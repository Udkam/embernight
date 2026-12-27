"""Measure phase curves in HOLD 100% BVHs. Requires NumPy and SciPy.

HOLD (RAI Institute and Boston Dynamics, 2026), CC BY 4.0.
https://github.com/rai-opensource/hold/tree/main/data/bvh/100_percent_scale
https://creativecommons.org/licenses/by/4.0/
The game carries only phase-normalized, symmetric joint/height statistics.
Run with absolute paths: python hold_stride.py INPUT_DIR OUTPUT_JS
"""
from pathlib import Path
import hashlib
import json
import sys

import numpy as np
from scipy.spatial.transform import Rotation
from scipy.ndimage import gaussian_filter1d

TAKES = {
    "S6_normal_walk": "d2b11a2777e7b54e138314fc14150212dc035b3ed38a6dc77ac3596ab6a4d5fd",
    "S6_sprint": "1a712fc50294e02244d15b015e39d78dc6cfad12c143dd557d8698e7e6f2da91",
    "shuffle_turn_in_place": "7087b1c65a9686fcadc2468b471756bb2486e708c75a4ecb9777005e180b401e"
}
HZ = 120


def read_bvh(path):
    """Forward kinematics in metres, Z up. Each joint specifies its own intrinsic Euler order."""
    if hashlib.sha256(path.read_bytes()).hexdigest() != TAKES[path.stem]:
        raise ValueError(f'Unexpected BVH file {path}')
    with path.open('r', encoding='utf-8') as stream:
        hz, positions = solve_bvh(stream)
    assert hz == HZ
    return positions


def solve_bvh(stream):
    """Return frame rate and world joints in the input coordinate system."""
    stack, bones = [], []
    count = 0
    for row in stream:
        parts = row.split()
        if not parts:
            continue
        if parts[0] in ('ROOT', 'JOINT'):
            stack.append(parts[1])
        elif parts[0] == 'End':
            stack.append(None)
        elif parts[0] == '}':
            stack.pop()
        elif parts[0] == 'OFFSET':
            offset = np.asarray(parts[1:4], dtype=np.float64)
        elif parts[0] == 'CHANNELS':
            size = int(parts[1])
            assert size in (3, 6) and all(c.endswith('rotation') for c in parts[-3:])
            if size == 6:
                assert parts[2:5] == ['Xposition', 'Yposition', 'Zposition']
            order = ''.join(c[0] for c in parts[-3:])
            parent = stack[-2] if len(stack) > 1 else None
            bones.append((stack[-1], parent, offset, order, count, size))
            count += size
        elif parts[0] == 'MOTION':
            break
    frames = int(stream.readline().split()[-1])
    dt = float(stream.readline().split()[-1])
    hz = round(1 / dt)
    assert hz > 0 and abs(dt * hz - 1) < .0001 and not stack
    values = np.loadtxt(stream, dtype=np.float64)
    assert values.shape == (frames, count) and np.isfinite(values).all()
    positions, world = {}, {}
    for name, parent, offset, order, first, size in bones:
        stop = first + size
        r = Rotation.from_euler(order, values[:, stop - 3:stop], degrees=True)
        local = offset + values[:, first:first + 3] if size == 6 else offset
        if parent is None:
            world[name] = r
            positions[name] = local
        else:
            world[name] = world[parent] * r
            positions[name] = positions[parent] + world[parent].apply(local)
    return hz, positions


def smooth(a, sigma=2.5):
    return gaussian_filter1d(a, sigma, axis=0, mode='nearest')


def velocity(x):
    return np.gradient(smooth(x), axis=0) * HZ


def speed(x):
    return np.linalg.norm(velocity(x), axis=1)


def heading(p, suffix):
    axis = p['Right'+suffix] - p['Left'+suffix]
    return np.unwrap(np.arctan2(axis[:, 1], axis[:, 0]))


def wrap(a):
    return np.arctan2(np.sin(a), np.cos(a))


def measures(p):
    hips = p['Hips']
    pelvis = heading(p, 'UpLeg')
    chest = heading(p, 'Arm')
    motion = speed(hips[:, :2])
    tangent = np.stack((-np.sin(pelvis), np.cos(pelvis)), axis=1)
    feet = sum(p[s+'ToeBase'] - p[s+'Foot'] for s in ('Left', 'Right'))
    if np.median(np.sum(tangent * feet[:, :2], axis=1)) < 0:
        tangent *= -1
    fwd = np.sum(tangent * velocity(hips[:, :2]), axis=1)

    def ahead(v):
        return np.sum(tangent * v[:, :2], axis=1)
    out = {'h':hips[:, 2], 'speed':motion, 'forward':fwd,
           'chest':wrap(chest-pelvis), 'hips':pelvis, 'shoulders':chest,
           'arm':ahead(p['LeftHand'] - p['RightHand']),
           'leg':ahead(p['LeftFoot'] - p['RightFoot'])}
    for side in ['Left', 'Right']:
        a = p[side + 'SoleHeel_Estimated']
        b = p[side + 'SoleToe_Estimated']
        key = side[0]
        out[key+'z'] = np.minimum(a[:, 2], b[:, 2])
        out[key+'speed'] = np.minimum(speed(a), speed(b))
    return out


def contacts(d, side):
    # Either the heel or the toe can carry the weight. The full foot may
    # rock through the transition, so use the lower and slower envelopes.
    planted = (d[side+'speed'] < .22) & (d[side+'z'] < .024)
    intervals = np.flatnonzero(np.diff(np.r_[0, planted, 0])).reshape(-1, 2)
    return np.array([.5*(i+j-1) for i, j in intervals if j-i >= 7])


def stride(d, minimum):
    centres, opposite = (contacts(d, side) for side in 'LR')
    cycles = []
    for a, b in zip(centres, centres[1:]):
        if not .4*HZ < b-a < 1.7*HZ:
            continue
        meet = opposite[np.logical_and(a+.28*(b-a) < opposite, opposite < a+.72*(b-a))]
        if len(meet) != 1:
            continue
        span = slice(round(a), round(b))
        fwd = d['forward'][span].mean()
        if fwd < max(minimum, .8*d['speed'][span].mean()):
            continue
        if np.ptp(d['hips'][span]) > .75:
            continue
        cycles.append((a, meet[0], b))
    if len(cycles) < 8:
        raise ValueError('Too few complete, forward strides')
    x = np.arange(len(d['h']))
    times = [np.interp(np.arange(32)/32, [0, .5, 1], sample) for sample in cycles]
    result = {'cycles':len(cycles)}
    for key in ('h', 'chest', 'arm'):
        values = np.array([np.interp(t, x, d[key]) for t in times])
        values -= values.mean(axis=1, keepdims=True)
        # Left/right attitudes are opposite. Height repeats every step.
        sign = 1 if key == 'h' else -1
        values = .5*(values+sign*np.roll(values, 16, axis=1))
        curve = gaussian_filter1d(np.median(values, axis=0), .85, mode='wrap')
        curve -= curve.mean()
        result[key] = np.round(curve[:16], 6).tolist()
    return result


def shoulder_delay(d):
    hip = smooth(velocity(d['hips']), 4)
    shoulder = smooth(velocity(d['shoulders']), 4)
    # Positive k is a later shoulder sample. Use a common interval.
    lags = range(-36, 37)
    corr = [np.corrcoef(hip[36:-36], shoulder[36+k:len(hip)-36+k])[0,1] for k in lags]
    if max(corr) < .9:
        raise ValueError('Unreliable turn lag')
    return lags[int(np.argmax(corr))]


def main(folder, out):
    if not folder.is_absolute() or not out.is_absolute() or out.name != 'hold-stride.js':
        raise ValueError('Expected absolute INPUT_DIR and OUTPUT_DIR/hold-stride.js')
    curves = {}
    for name, key in zip(TAKES, ('walk', 'run', 'delay')):
        d = measures(read_bvh(folder/(name+'.bvh')))
        if key == 'delay':
            curves['delay'] = shoulder_delay(d)
        else:
            curves[key] = stride(d, .6 if key == 'walk' else 1.2)
        print(name, len(d['h']), curves[key] if key=='delay' else curves[key]['cycles'])
    lines = [
        '// HOLD: Humanoid Omniskill Loco-manipulation Dataset (2026). Performer Jonathan Foster.',
        '// RAI Institute and Boston Dynamics. https://github.com/rai-opensource/hold',
        '// CC BY 4.0 https://creativecommons.org/licenses/by/4.0/',
        '// Processed by scripts/studio/hold_stride.py. Symmetric medians from forward strides.',
        '// First half-cycle, metres and radians. Phase 0 = left midstance. Delay at 120 Hz.',
        'export const turnDelay='+str(curves['delay'])+'/120;'
    ]
    for name in ('walk','run'):
        row = curves[name]
        lines.append('export const '+name+'={')
        for key, values in row.items():
            lines.append('  '+key+':'+json.dumps(values, separators=(',',':'))+',')
        lines.append('};')
    out.write_text('\n'.join(lines)+'\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main(*map(Path, sys.argv[1:]))
