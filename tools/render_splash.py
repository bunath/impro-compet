#!/usr/bin/env python3
"""
Rend la vidéo de démarrage (public/splash.mp4) : un palet de hockey en 3D qui tombe en
tournant sur lui-même, rebondit et se pose sous cinq projecteurs, sur une patinoire.

Moteur : lancer de rayons maison (numpy) — aucune dépendance 3D, tout est déterministe.
Usage : python3 tools/render_splash.py [--w 1920 --h 1080 --fps 30 --out public/splash.mp4]
        python3 tools/render_splash.py --still 0.8,1.6,3.0   # images PNG de test dans /tmp
Nécessite : numpy, opencv-python (cv2), ffmpeg dans le PATH.
"""
import argparse
import math
import subprocess

import cv2
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('--w', type=int, default=1920)
ap.add_argument('--h', type=int, default=1080)
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--dur', type=float, default=6.0)
ap.add_argument('--out', default='public/splash.mp4')
ap.add_argument('--still', default='')
ap.add_argument('--frames', default='', help='dossier d\'images intermédiaires (rendu reprenable)')
args = ap.parse_args()
W, H, FPS, DUR = args.w, args.h, args.fps, args.dur
ASPECT = W / H
TANH = math.tan(math.radians(38) / 2)
f32 = np.float32

# ---------- constantes de scène ----------
R_PUCK, H_PUCK = 1.0, 0.33          # rayon, demi-épaisseur
G = 6.8                             # gravité (échelle de scène)
T0, TL = 0.25, 1.65                 # début de chute, premier contact
BOUNCES = [(0.0, 0.62, 0.34), (0.62, 0.33, 0.09), (0.95, 0.17, 0.022)]  # (début, durée, hauteur)
LIGHTS = [  # x, couleur
    (-7.0, (1.0, 0.68, 0.22)),
    (-3.6, (0.25, 0.65, 1.0)),
    (0.0, (1.0, 1.0, 1.0)),
    (3.6, (1.0, 0.28, 0.55)),
    (7.0, (0.62, 0.45, 1.0)),
]
AMBER = np.array((1.0, 0.62, 0.12), f32)
CYAN = np.array((0.2, 0.7, 1.0), f32)

# ---------- textures des faces (texte gravé) ----------
TEXN = 512

def make_tex(word):
    img = np.zeros((TEXN, TEXN), np.uint8)
    (tw, th_), _ = cv2.getTextSize(word, cv2.FONT_HERSHEY_DUPLEX, 2.0, 5)
    cv2.putText(img, word, ((TEXN - tw) // 2, (TEXN + th_) // 2), cv2.FONT_HERSHEY_DUPLEX, 2.0, 255, 5, cv2.LINE_AA)
    return cv2.GaussianBlur(img, (0, 0), 0.8).astype(np.float32) / 255

FACE_TEX = {1: make_tex('IMPRO'), 2: make_tex('MATCH')}

# ---------- utilitaires ----------
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def norm(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

def rot_x(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], f32)

def rot_y(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], f32)

def rot_z(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], f32)

# grille de pixels (une fois)
xs = ((np.arange(W, dtype=f32) + 0.5) / W * 2 - 1) * TANH * ASPECT
ys = (1 - (np.arange(H, dtype=f32) + 0.5) / H * 2) * TANH
PX, PY = np.meshgrid(xs, ys)
YY, XX = np.mgrid[0:H, 0:W].astype(f32)

rng = np.random.default_rng(7)
MOTES = np.stack([rng.uniform(-5.5, 5.5, 140), rng.uniform(0.2, 7.5, 140), rng.uniform(-3.5, 3.0, 140)], 1)
MOTE_PHASE = rng.uniform(0, 6.28, 140)
NOISE_LOW = rng.random((9, 16)).astype(f32)

class Cam:
    def __init__(self, t):
        p = float(smooth(0.0, DUR, t))
        self.pos = np.array([0.8 * math.sin(p * math.pi * 1.2), 2.3 - 0.5 * p, 7.4 - 1.7 * p], f32)
        target = np.array([0.0, 1.0 - 0.15 * p, 0.0], f32)
        self.f = norm(target - self.pos)
        self.r = norm(np.cross(self.f, np.array([0, 1, 0], f32)))
        self.u = np.cross(self.r, self.f)

    def rays(self, px, py):
        d = self.f + px[..., None] * self.r + py[..., None] * self.u
        return norm(d)

    def project(self, P):
        v = P - self.pos
        z = v @ self.f
        x = (v @ self.r) / (z * TANH * ASPECT)
        y = (v @ self.u) / (z * TANH)
        return (x + 1) / 2 * W, (1 - y) / 2 * H, z

# ---------- animation du palet ----------
def puck_state(t):
    """Retourne (centre, matrice de rotation local->monde, intensité du flash d'atterrissage)."""
    s = t - TL
    if t < TL:
        u = float(np.clip((t - T0) / (TL - T0), 0, 1))
        alpha = 4 * math.pi * (1 - (1 - u) ** 1.7)       # culbutes, finit à plat
        beta = 0.35 * math.sin(7.0 * (t - T0)) * (1 - u)
        psi = 12.0 * max(0.0, t - T0)
    else:
        w = 0.30 * math.exp(-2.1 * s)
        alpha = w * math.sin(17.0 * s)
        beta = w * 0.8 * math.cos(17.0 * s)
        psi = 12.0 * (TL - T0) + 12.0 * 0.9 * (1 - math.exp(-s / 0.9))
    Rm = rot_y(psi) @ rot_x(alpha) @ rot_z(beta)
    r11 = abs(float(Rm[1, 1]))
    rest = H_PUCK * r11 + R_PUCK * math.sqrt(max(0.0, 1 - r11 * r11))  # hauteur du centre posé sur la tranche
    if t < TL:
        y = max(H_PUCK + 0.5 * G * (TL - t) ** 2, rest)
        flash = 0.0
    else:
        b = 0.0
        for st, d, h in BOUNCES:
            if st <= s < st + d:
                x = (s - st) / d
                b = h * 4 * x * (1 - x)
        y = rest + b
        flash = math.exp(-s * 5.5)
        for st, d, _ in BOUNCES[1:]:
            if s >= st:
                flash += 0.35 * math.exp(-(s - st) * 9)
    return np.array([0.0, y, 0.0], f32), Rm, flash

# ---------- lancer de rayons du palet ----------
def ring(r, a, b, soft=0.012):
    return smooth(a - soft, a + soft, r) * (1 - smooth(b - soft, b + soft, r))

def puck_trace(O, D, C, Rm, lights, cam_pos, light_gain):
    """O, D : (N,3). Retourne (rgb (N,3), hit (N,) bool, t (N,))."""
    N = D.shape[0]
    p = (O - C) @ Rm              # = Rm^T (O-C) en vecteurs lignes
    d = D @ Rm
    ox, oy, oz = p[:, 0], p[:, 1], p[:, 2]
    dx, dy, dz = d[:, 0], d[:, 1], d[:, 2]
    inf = np.float32(1e9)
    # flanc
    a = dx * dx + dz * dz
    b = ox * dx + oz * dz
    c = ox * ox + oz * oz - R_PUCK**2
    disc = b * b - a * c
    ok = (disc > 0) & (a > 1e-8)
    ts = np.where(ok, (-b - np.sqrt(np.maximum(disc, 0))) / np.maximum(a, 1e-8), inf)
    ys_ = oy + ts * dy
    ts = np.where((ts > 1e-4) & (np.abs(ys_) <= H_PUCK), ts, inf)
    # disques
    with np.errstate(divide='ignore', invalid='ignore'):
        tt = (H_PUCK - oy) / dy
        tb = (-H_PUCK - oy) / dy
    xt, zt = ox + tt * dx, oz + tt * dz
    xb, zb = ox + tb * dx, oz + tb * dz
    tt = np.where((tt > 1e-4) & (xt * xt + zt * zt <= R_PUCK**2), tt, inf)
    tb = np.where((tb > 1e-4) & (xb * xb + zb * zb <= R_PUCK**2), tb, inf)
    t = np.minimum(np.minimum(ts, tt), tb)
    hit = t < inf / 2
    which = np.where(t == tt, 1, np.where(t == tb, 2, 0))  # 0 flanc, 1 dessus, 2 dessous
    q = p + t[:, None] * d
    qx, qy, qz = q[:, 0], q[:, 1], q[:, 2]
    r = np.sqrt(qx * qx + qz * qz)
    th = np.arctan2(qz, qx)
    # normales locales
    n = np.zeros((N, 3), f32)
    side = which == 0
    k = smooth(H_PUCK - 0.07, H_PUCK, np.abs(qy)) * 1.1  # biseau
    n[:, 0] = np.where(side, qx, 0)
    n[:, 2] = np.where(side, qz, 0)
    n[:, 1] = np.where(side, np.sign(qy) * k, np.where(which == 1, 1, -1))
    n = norm(n)
    # albédo
    alb = np.empty((N, 3), f32)
    alb[:] = (0.028, 0.03, 0.038)
    emit = np.zeros((N, 3), f32)
    # flanc : fines stries + liseré ambre
    stria = (0.5 + 0.5 * np.sin(th * 90)) * 0.012
    alb = np.where(side[:, None], (0.026 + stria)[:, None] * np.ones(3, f32), alb)
    band = side & (np.abs(qy) < 0.022)
    emit += np.where(band[:, None], AMBER * 0.55, 0)
    # faces
    for face, col in ((1, AMBER), (2, CYAN)):
        m = which == face
        ang = th if face == 1 else -th
        e = ring(r, 0.80, 0.845) * 0.9
        ticks = ring(r, 0.885, 0.965) * (np.abs(np.sin(ang * 6)) > 0.985)  # 12 repères
        wedge = ring(r, 0.66, 0.78) * (np.abs(((ang + math.pi) % (2 * math.pi)) - math.pi) < 0.07)  # repère de rotation
        tex = FACE_TEX[face]
        cx = np.clip(((qx if face == 1 else -qx) * 0.5 + 0.5) * (TEXN - 1), 0, TEXN - 1).astype(np.int32)
        cz = np.clip((qz * 0.5 + 0.5) * (TEXN - 1), 0, TEXN - 1).astype(np.int32)
        txt = tex[cz, cx] * (r < 0.62)
        e = np.clip(e + ticks * 0.9 + wedge + txt, 0, 1)
        emit += np.where(m[:, None], col * e[:, None] * 0.75, 0)
        lift = ring(r, 0.0, 0.64, 0.06) * 0.012
        alb = np.where(m[:, None], alb + lift[:, None], alb)
    # éclairage monde
    nw = n @ Rm.T
    P = O + t[:, None] * D
    V = norm(cam_pos - P)
    col = np.zeros((N, 3), f32)
    for lp, lc in lights:
        L = norm(lp - P)
        diff = np.maximum((nw * L).sum(1), 0)
        Hh = norm(L + V)
        spec = np.maximum((nw * Hh).sum(1), 0) ** 70
        col += (diff[:, None] * alb * 2.0 + spec[:, None] * 0.45) * np.array(lc, f32) * light_gain
    fres = (1 - np.clip((nw * V).sum(1), 0, 1)) ** 3
    col += fres[:, None] * np.array((0.10, 0.16, 0.30), f32) * 0.35
    col += emit
    return col, hit, t

# ---------- étincelles à l'impact ----------
SP_N = 70
SP_ANG = rng.uniform(0, 2 * math.pi, SP_N)
SP_SPD = rng.uniform(1.4, 5.2, SP_N)
SP_UP = rng.uniform(1.2, 4.6, SP_N)
SP_LIFE = rng.uniform(0.45, 0.95, SP_N)

def sparks(img, cam, s, amp):
    if s <= 0 or s > 1.0:
        return
    layer = np.zeros((H, W, 3), f32)
    for k in range(SP_N):
        if s > SP_LIFE[k]:
            continue
        def pos(ss):
            return np.array([math.cos(SP_ANG[k]) * SP_SPD[k] * ss * 0.55,
                             0.12 + SP_UP[k] * ss - 0.5 * G * ss * ss,
                             math.sin(SP_ANG[k]) * SP_SPD[k] * ss * 0.35], f32)
        a, b = pos(s), pos(max(0.0, s - 0.035))
        if a[1] < 0.03:
            continue
        ax, ay, _ = cam.project(a)
        bx, by, _ = cam.project(b)
        br = (1 - s / SP_LIFE[k]) ** 1.5 * amp
        cv2.line(layer, (int(bx), int(by)), (int(ax), int(ay)), (br * 1.0, br * 0.85, br * 0.55), max(1, int(2.5 * H / 1080)), cv2.LINE_AA)
    img += cv2.GaussianBlur(layer, (0, 0), 1.6 * H / 1080) * 2.2 + layer

# ---------- rendu d'une image ----------
def render(t):
    cam = Cam(t)
    C, Rm, flash = puck_state(t)
    master = float(smooth(0.0, 0.9, t))
    conv = float(smooth(0.5, 2.1, t))
    gain = master * (1.0 + 0.9 * flash)

    # ----- rayons du plan complet -----
    D = cam.rays(PX, PY)                                  # (H,W,3)
    Dy = D[..., 1]
    is_floor = Dy < -1e-4
    with np.errstate(divide='ignore', invalid='ignore'):
        tf = -cam.pos[1] / Dy
    tf = np.where(is_floor, tf, 0).astype(f32)
    Pf_x = cam.pos[0] + tf * D[..., 0]
    Pf_z = cam.pos[2] + tf * D[..., 2]

    # ----- fond : dégradé + halo -----
    yv = YY / H
    bg = np.empty((H, W, 3), f32)
    bg[:] = np.array((0.010, 0.013, 0.026), f32)
    glow = np.exp(-(((XX / W - 0.5) * 1.6) ** 2 + ((yv - 0.42) * 2.2) ** 2) * 2.2)
    bg += glow[..., None] * np.array((0.020, 0.030, 0.060), f32) * master

    # ----- patinoire -----
    dist = np.sqrt(Pf_x**2 + Pf_z**2 + 1e-6)
    fog = np.exp(-np.maximum(tf, 0) / 26.0)
    floor = np.empty((H, W, 3), f32)
    floor[:] = np.array((0.020, 0.028, 0.045), f32)
    # reflets diffus + marquages
    floor += (0.020 * np.exp(-((Pf_z + 3.0) ** 2) / 40.0))[..., None] * np.array((0.4, 0.6, 1.0), f32)
    circle = np.exp(-(((dist - 2.9) / 0.028) ** 2))
    dot = np.exp(-((dist / 0.10) ** 2))
    cline = np.exp(-((Pf_x / 0.03) ** 2)) * (np.abs(Pf_z) < 7.5)
    floor += (circle + dot)[..., None] * np.array((0.10, 0.28, 0.85), f32) * 0.9 * master
    floor += cline[..., None] * np.array((0.80, 0.10, 0.16), f32) * 0.30 * master
    # flaques de lumière
    for i, (lx, lc) in enumerate(LIGHTS):
        tx = lx * 0.55 * (1 - conv) + 1.9 * math.sin(1.4 * t + i * 1.3) * (1 - conv) + 0.35 * (i - 2) * conv * 0.0
        tz = 0.0
        dd = (Pf_x - tx) ** 2 + ((Pf_z - tz) * 1.5) ** 2
        floor += np.exp(-dd / (1.1 + 0.0 * conv))[..., None] * np.array(lc, f32) * 0.09 * gain
    # anneau d'onde à l'atterrissage
    s = t - TL
    if s > 0:
        rr = 0.9 + 7.0 * s
        wave = np.exp(-(((dist - rr) / 0.16) ** 2)) * math.exp(-s * 2.6)
        floor += wave[..., None] * np.array((0.7, 0.85, 1.0), f32) * 0.9
    # ombre portée douce
    hgt = float(C[1])
    sh = np.exp(-((Pf_x - C[0]) ** 2 + (Pf_z - C[2]) ** 2) / (2 * (0.95 + 0.12 * hgt) ** 2)) * (0.75 / (1 + 0.6 * hgt))
    floor *= (1 - sh)[..., None] * 0.9 + 0.1

    # ----- reflet du palet dans la glace -----
    puck_ref = np.zeros((H, W, 3), f32)
    lights3 = []
    for i, (lx, lc) in enumerate(LIGHTS):
        lights3.append((np.array([lx * 0.8, 9.0, 2.0], f32), lc))
    cpx, cpy, cz = cam.project(np.array([C[0], -C[1], C[2]], f32))
    half = int(1.35 * 1.06 / (cz * TANH) * H / 2) + 6
    x0, x1 = int(max(0, cpx - half * 1.1)), int(min(W, cpx + half * 1.1))
    y0, y1 = int(max(0, cpy - half)), int(min(H, cpy + half))
    if x1 > x0 and y1 > y0:
        sub = (slice(y0, y1), slice(x0, x1))
        fl = is_floor[sub]
        if fl.any():
            Pm = np.stack([Pf_x[sub], np.zeros_like(Pf_x[sub]), Pf_z[sub]], -1)[fl]
            Dm = D[sub][fl].copy()
            Dm[:, 1] *= -1
            colr, hit, _ = puck_trace(Pm, Dm, C, Rm, lights3, cam.pos, gain)
            blk = np.zeros(Pm.shape, f32)
            blk[hit] = colr[hit]
            tmp = np.zeros((y1 - y0, x1 - x0, 3), f32)
            tmp[fl] = blk
            puck_ref[sub] = tmp
    refl_k = 0.32 * np.clip(1 - tf / 40.0, 0, 1)
    img = np.where(is_floor[..., None], floor * fog[..., None] + (1 - fog[..., None]) * bg + puck_ref * refl_k[..., None], bg)

    # ----- faisceaux volumétriques -----
    beam_lum = np.zeros((H, W), f32)
    nlow = cv2.resize(NOISE_LOW + 0.12 * math.sin(t * 1.3), (W, H), interpolation=cv2.INTER_CUBIC)
    haze = 0.82 + 0.35 * np.clip(nlow, 0, 1)
    scale = H / 1080.0
    for i, (lx, lc) in enumerate(LIGHTS):
        A = cam.project(np.array([lx * 1.15, 11.0, 2.0], f32))
        tx = lx * 0.55 * (1 - conv) + 1.9 * math.sin(1.4 * t + i * 1.3) * (1 - conv)
        B = cam.project(np.array([tx, 0.2, 0.0], f32))
        ax, ay = A[0], A[1]
        bx, by = B[0], B[1]
        vx, vy = bx - ax, by - ay
        L2 = vx * vx + vy * vy
        sp = ((XX - ax) * vx + (YY - ay) * vy) / L2
        dperp = ((XX - ax) * vy - (YY - ay) * vx) / math.sqrt(L2)
        w = (5 + 52 * np.clip(sp, 0, 1.3)) * scale
        core = np.exp(-0.5 * (dperp / w) ** 2)
        fade = smooth(-0.02, 0.06, sp) * (1 - smooth(0.98, 1.22, sp)) * (1 - 0.5 * np.clip(sp, 0, 1))
        inten = (core * fade * haze).astype(f32)
        beam_lum += inten * float(np.mean(lc))
        img += inten[..., None] * np.array(lc, f32) * (0.34 * gain)

    # ----- poussières dans les faisceaux -----
    for m in range(len(MOTES)):
        P = MOTES[m].copy()
        P[1] = 7.8 - ((7.8 - P[1]) + 0.35 * t) % 7.6
        P[0] += 0.25 * math.sin(0.8 * t + MOTE_PHASE[m])
        mx, my, mz = cam.project(P.astype(f32))
        if not (3 < mx < W - 3 and 3 < my < H - 3):
            continue
        ix, iy = int(mx), int(my)
        lum = float(beam_lum[iy, ix])
        if lum < 0.05:
            continue
        rad = max(1.0, 2.6 * scale * 7.0 / mz)
        r0 = int(rad * 2) + 1
        ya, yb, xa, xb = max(0, iy - r0), min(H, iy + r0 + 1), max(0, ix - r0), min(W, ix + r0 + 1)
        g = np.exp(-(((XX[ya:yb, xa:xb] - mx) ** 2 + (YY[ya:yb, xa:xb] - my) ** 2) / (2 * rad * rad)))
        img[ya:yb, xa:xb] += (g * lum * 0.9 * gain)[..., None] * np.array((1.0, 0.95, 0.85), f32)

    sparks(img, cam, t - TL, 1.4)
    sparks(img, cam, (t - (TL + BOUNCES[1][0])) * 0.9, 0.7)

    # ----- palet (au premier plan) -----
    ppx, ppy, pz = cam.project(C)
    half = int(1.35 * 1.06 / (pz * TANH) * H / 2) + 6
    x0, x1 = int(max(0, ppx - half * 1.1)), int(min(W, ppx + half * 1.1))
    y0, y1 = int(max(0, ppy - half)), int(min(H, ppy + half))
    if x1 > x0 and y1 > y0:
        sub = (slice(y0, y1), slice(x0, x1))
        Dp = D[sub].reshape(-1, 3)
        O = np.broadcast_to(cam.pos, Dp.shape)
        colp, hit, _ = puck_trace(O, Dp, C, Rm, lights3, cam.pos, gain)
        block = img[sub].reshape(-1, 3)
        block[hit] = colp[hit]
        img[sub] = block.reshape(y1 - y0, x1 - x0, 3)
        # petit éclat d'impact
        if flash > 0.02:
            ix, iy, _ = cam.project(np.array([0, 0.05, 0], f32))
            g = np.exp(-(((XX - ix) / (260 * scale)) ** 2 + ((YY - iy) / (60 * scale)) ** 2))
            img += g[..., None] * np.array((0.9, 0.95, 1.0), f32) * 0.55 * flash

    # ----- post : bloom, tonemap, vignette, grain -----
    small = cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    bright = np.maximum(small - 0.75, 0)
    bloom = cv2.GaussianBlur(bright, (0, 0), 10 * scale)
    bloom2 = cv2.GaussianBlur(bright, (0, 0), 28 * scale)
    bl = cv2.resize(bloom * 0.9 + bloom2 * 0.9, (W, H), interpolation=cv2.INTER_CUBIC)
    tiny = cv2.resize(small, (W // 8, H // 8), interpolation=cv2.INTER_AREA)
    streak = cv2.GaussianBlur(np.maximum(tiny - 1.0, 0), (0, 0), sigmaX=35 * scale, sigmaY=0.8)
    img = img + bl + cv2.resize(streak, (W, H), interpolation=cv2.INTER_CUBIC) * 0.7
    a, b_, c_, d_, e_ = 2.51, 0.03, 2.43, 0.59, 0.14
    img = np.clip((img * (a * img + b_)) / (img * (c_ * img + d_) + e_), 0, 1)  # ACES
    vig = 1 - 0.55 * (((XX / W - 0.5) * 1.5) ** 2 + ((YY / H - 0.5) * 1.5) ** 2)
    img *= vig[..., None]
    img = img ** (1 / 2.2)
    img += rng.normal(0, 0.010, img.shape).astype(f32)
    img *= float(smooth(0.0, 0.3, t))          # fondu depuis le noir
    return (np.clip(img, 0, 1) * 255).astype(np.uint8)


def frame(t):
    """Flou de mouvement (3 échantillons) pendant la chute et les rebonds."""
    if T0 - 0.05 < t < TL + 0.7:
        acc = sum(render(t + o).astype(np.float32) for o in (-0.25 / FPS, 0.0, 0.25 / FPS)) / 3
        return acc.astype(np.uint8)
    return render(t)


if args.still:
    for tv in [float(x) for x in args.still.split(',')]:
        out = f'/tmp/still_{tv:.2f}.png'
        cv2.imwrite(out, cv2.cvtColor(frame(tv), cv2.COLOR_RGB2BGR))
        print(out)
else:
    import os
    total = int(DUR * FPS)
    fdir = args.frames or '/tmp/splash_frames'
    os.makedirs(fdir, exist_ok=True)
    for k in range(total):
        path = f'{fdir}/f{k:04d}.jpg'
        if os.path.exists(path):
            continue  # reprise après interruption
        img = cv2.cvtColor(frame(k / FPS), cv2.COLOR_RGB2BGR)
        cv2.imwrite(path + '.tmp.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 97])
        os.replace(path + '.tmp.jpg', path)
        if k % 10 == 0:
            print(f'{k}/{total}', flush=True)
    subprocess.run(
        ['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{fdir}/f%04d.jpg',
         '-vf', 'hqdn3d=2:2:4:4', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20',
         '-pix_fmt', 'yuv420p', '-movflags', '+faststart', args.out],
        check=True,
    )
    print('ok', args.out)
