"""047. Ways of making applied to ways of making. numpy only, about a minute."""
import numpy as np
from itertools import product, permutations
from functools import reduce
rng = np.random.default_rng(47)
P = [np.eye(2, dtype=complex), np.array([[0,1],[1,0]],complex), np.array([[0,-1j],[1j,0]]), np.diag([1.,-1]).astype(complex)]
dag = lambda a: a.conj().T
def sph(): v = rng.normal(size=3); return v/np.linalg.norm(v)
ns = lambda v: sum(x*p for x, p in zip(v, P[1:]))
rot = lambda v, t: np.cos(t)*P[0] - 1j*np.sin(t)*ns(v)
deph = lambda v, p: [np.sqrt(1-p)*P[0], np.sqrt(p)*ns(v)]
WALL = [p/2 for p in P]                                            # forgets everything about a two-state thing
act = lambda K, r: sum(k @ r @ dag(k) for k in K)
def switch(A, B, r):
    """both orders of A and B side by side, one use of each. returns the pair (control x thing)"""
    out = np.zeros((4, 4), complex)
    for a in A:
        for b in B: W = np.vstack([b@a, a@b])/np.sqrt(2); out += W @ r @ dag(W)
    return out
INP = [(P[0]+s*p)/2 for p in P[1:] for s in (1, -1)]
def order_test(A, B, N):
    """The question of 050. Read the thing after A then B, and after B then A, from six starts"""
    for r in INP:
        x, y = act(B, act(A, r)), act(A, act(B, r))
        for p in P[1:]:
            f = [rng.binomial(N, min(max((1+np.trace(p@z).real)/2, 0), 1))/N for z in (x, y)]
            if abs(f[0]-f[1]) > 4*np.sqrt((f[0]*(1-f[0])+f[1]*(1-f[1])+1/N)/N): return True
    return False
def beside_test(A, B, N, err=.01):
    """both orders at once. Count how often the control comes out odd, with one reading in a hundred misread"""
    for r in INP:
        o = switch(A, B, r); odd = (np.trace(o[:2, :2]+o[2:, 2:]-o[:2, 2:]-o[2:, :2]).real)/2
        q = odd*(1-err) + (1-odd)*err; f = rng.binomial(N, min(max(q, 0), 1))/N
        if f > err + 4*np.sqrt(err*(1-err)/N): return True
    return False
def perp(v): w = np.cross(v, sph()); return w/np.linalg.norm(w)
def world(kind):
    v = sph(); u = lambda: rng.uniform(.08, .5)
    if kind == 'two noises, axes at right angles': return deph(v, u()), deph(perp(v), u())
    if kind == 'a turn and an even noise': p = u(); return [rot(sph(), rng.uniform(.3, 1.2))], [np.sqrt(1-p)*P[0]] + [np.sqrt(p/3)*x for x in P[1:]]
    if kind == 'two turns': return [rot(sph(), rng.uniform(.3, 1.2))], [rot(sph(), rng.uniform(.3, 1.2))]
    if kind == 'fake: same axis, noise and noise': return deph(v, u()), deph(v, u())
    if kind == 'fake: same axis, turn and noise': return [rot(v, rng.uniform(.3, 1.2))], deph(v, u())
if __name__ == '__main__':
    print("PART 1  beside applied to order. 4000 readings per setting, 120 worlds each (1000 for fakes)")
    for k in ('two turns', 'two noises, axes at right angles', 'a turn and an even noise', 'fake: same axis, noise and noise', 'fake: same axis, turn and noise'):
        n = 1000 if k[0] == 'f' else 120; W = [world(k) for _ in range(n)]
        print(f"  {k:36s} order test sees a gap in {sum(order_test(a, b, 4000) for a, b in W):4d}, both orders at once in {sum(beside_test(a, b, 4000) for a, b in W):4d}, of {n}")
    print("\nPART 2  walls. Each wall erases a two-state thing completely. n walls, one use of each. What still depends on what was sent in")
    def walls(orders, n, r):
        m = len(orders); out = np.zeros((2*m, 2*m), complex)
        for c in product(range(4), repeat=n):
            W = np.vstack([reduce(lambda x, i: WALL[c[i]]@x, o, P[0]) for o in orders])/np.sqrt(m); out += W @ r @ dag(W)
        return out
    def nest(n): return [(0,)] if n == 1 else [o+(n-1,) for o in nest(n-1)] + [(n-1,)+o for o in nest(n-1)]
    fam = {'one after another': lambda n: [tuple(range(n))], 'two orders of two, the rest fixed': lambda n: [(0, 1)+tuple(range(2, n)), (1, 0)+tuple(range(2, n))],
           'nested, each wall first or last': nest, 'every order': lambda n: list(permutations(range(n)))}
    for nm, f in fam.items():
        row = []
        for n in (1, 2, 3, 4):
            O = f(n) if n > 1 else [(0,)]; X = [walls(O, n, r) for r in ((P[0]+P[3])/2, (P[0]-P[3])/2, (P[0]+P[1])/2, (P[0]+P[2])/2)]
            cnt = np.linalg.matrix_rank(np.array([x.ravel() for x in X]), tol=1e-9); d = np.abs(np.linalg.eigvalsh(X[0]-X[1])).sum()/2; row.append(f"{cnt} ({d:.4f})")
        print(f"  {nm:36s}" + "".join(f"{n} walls: {x:12s}" for n, x in zip((1, 2, 3, 4), row)))
    print("  first number: independent answers, 1 means nothing came through. in brackets: how well two opposite messages can be told apart, 0 to 1")

    print("\nPART 3  order applied to beside. Things with NO inner states, on a flat sheet where a swap remembers its direction")
    def paths(k, lev):
        S = {(0,)}
        for _ in range(k): S = {p+(p[-1]+s,) for p in S for s in (1, -1) if 0 <= p[-1]+s <= lev}
        return sorted(S, key=lambda p: (p[-1], p))
    def braid(k, lev):
        th = np.pi/(lev+2); q = lambda n: np.sin(n*th)/np.sin(th); S = paths(k, lev); ix = {p: i for i, p in enumerate(S)}; gens = []
        A = 1j*np.exp(1j*th/2)
        for i in range(1, k):
            e = np.zeros((len(S),)*2)
            for p in S:
                if p[i-1] == p[i+1]:
                    for s in (1, -1):
                        t = p[:i]+(p[i-1]+s,)+p[i+1:]
                        if t in ix: e[ix[t], ix[p]] = np.sqrt(q(p[i]+1)*q(t[i]+1))/q(p[i-1]+1)
            assert np.allclose(e@e, 2*np.cos(th)*e); b = A*np.eye(len(S)) + e/A; assert np.allclose(b@dag(b), np.eye(len(S))); gens.append(b)
        for i in range(k-2): assert np.allclose(gens[i]@gens[i+1]@gens[i], gens[i+1]@gens[i]@gens[i+1])
        return gens, S
    def dials(gens, S):
        """size of the family of continuous turns that the swaps come arbitrarily close to. 0 when only finitely many moves exist"""
        ends = np.array([p[-1] for p in S]); n = len(S); blocks = [np.where(ends == c)[0] for c in sorted(set(ends))]; best = 0
        if len(gens) < 2: return 0
        g0 = np.random.default_rng(5)
        def word(m):
            g = np.eye(n)
            for _ in range(m): x = gens[int(g0.integers(len(gens)))]; g = g @ (x if g0.random() < .5 else dag(x))
            return g
        def flat(M):                                               # drop moves between blocks and the mere phase of each block
            out = np.zeros_like(M, dtype=complex)
            for b in blocks: I = np.ix_(b, b); out[I] = M[I] - np.trace(M[I])/len(b)*np.eye(len(b))
            return out
        for _ in range(8):
            g = word(int(g0.integers(3, 9))); M = 1
            for b in blocks:                                       # a power of g that is a mere phase on every block where g has finite order
                h = g[np.ix_(b, b)]; Q = np.eye(len(b))
                for m in range(1, 1001):
                    Q = Q@h
                    if np.linalg.norm(Q-Q[0, 0]*np.eye(len(b))) < 1e-7: M = np.lcm(M, m); break
            G = np.linalg.matrix_power(g, int(M)); H = np.zeros((n, n), complex)
            for b in blocks:
                I = np.ix_(b, b); w, V = np.linalg.eig(G[I])
                if np.ptp(np.abs(w-w[0])) < 1e-5: continue
                tag = {}                                           # any mix of the parts that turn at different speeds
                for z in w: tag.setdefault(complex(np.round(z, 5)), g0.normal())
                U = np.linalg.qr(V)[0] if len(tag) == len(b) else V; H[I] = V @ np.diag([tag[complex(np.round(z, 5))] for z in w]) @ np.linalg.inv(V)
            H = flat(H)
            if np.linalg.norm(H) < 1e-6: continue
            room = sum(len(b)**2-1 for b in blocks); T = []
            for _ in range(room+40): c = word(60); T.append((c@H@dag(c)).ravel())
            sv = np.linalg.svd(np.array(T), compute_uv=False); best = max(best, int((sv > 1e-6*sv[0]).sum()))
        return best
    print("   level  size of the thing " + "".join(f"{k:>5d} things" for k in (2, 3, 4, 5, 6)))
    for lev in (1, 2, 3, 4, 5, 8):
        print(f"   {lev:5d}  {2*np.cos(np.pi/(lev+2)):17.4f} " + "".join(f"{dials(*braid(k, lev)):12d}" for k in (2, 3, 4, 5, 6)))
    print("   ordinary swaps of things with no inner states make 0 at every number (051)")

    print("\nPART 4  forget")
    r2 = np.kron((P[0]+ns(sph()))/2, (P[0]+ns(sph()))/2); Sw = np.eye(4)[[0, 2, 1, 3]]; pt = lambda x: np.einsum('ikjk->ij', x.reshape(2, 2, 2, 2))
    U = np.cos(.6)*np.eye(4) - 1j*np.sin(.6)*Sw; one = pt(U@r2@dag(U)); print(f"  sharpness of a thing before {np.trace(pt(r2)@pt(r2)).real:.4f}, after a partial swap with a neighbour that is then forgotten {np.trace(one@one).real:.4f}")
    W = lambda r: act(WALL, r); x = (P[0]+ns(sph()))/2; print(f"  forgetting twice against forgetting once, difference {np.linalg.norm(W(W(x))-W(x)):.1e}")
    print(f"  forgetting which order was used (a coin picks it), then reading: gap between coin and no coin for two walls {np.linalg.norm((W(W(x))+W(W(x)))/2-W(W(x))):.1e}")
