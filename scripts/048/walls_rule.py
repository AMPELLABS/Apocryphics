"""048. When does a message pass a crowd of complete walls? numpy only."""
import numpy as np
from itertools import permutations, product
from fractions import Fraction
from collections import Counter
rng = np.random.default_rng(48)
def graph(p, q):
    """two orders of the same walls. walls are joined when the two orders disagree about which comes first"""
    n = len(p); a, b = np.argsort(p), np.argsort(q); return [sum(1 << j for j in range(n) if j != i and (a[i] < a[j]) != (b[i] < b[j])) for i in range(n)]
def rule(G):
    """(rank over 0/1 arithmetic, can lights-out be solved: a set of walls that every wall disagrees with an odd number of)"""
    n = len(G); rows = [g << 1 | 1 for g in G]; r = 0
    for c in range(n, 0, -1):
        piv = next((i for i in range(r, n) if rows[i] >> c & 1), None)
        if piv is None: continue
        rows[r], rows[piv] = rows[piv], rows[r]
        for i in range(n):
            if i != r and rows[i] >> c & 1: rows[i] ^= rows[r]
        r += 1
    return r, all(x != 1 for x in rows)
def loops(q, n):
    """same answer from the picture of index lines. q lists the walls of the second order when the first is 0..n-1.
    works for things with any number of states d. returns (closed loops, does the line from the message reach the exit)"""
    # left word: out -> wall(n-1) ... wall(0) -> message; right word likewise. an average wall joins its left and right copies crosswise
    pos = {w: i for i, w in enumerate(q)}; seen = set()
    def walk(i):                                                   # travel on gaps of the left word, gap i lies before wall i
        w = i; seen.add(('L', i))
        return w
    # gaps of left word 0..n (0 next to the message, n next to the exit), of the right word 0..n
    nxt = {}
    for w in range(n): i = pos[w]; nxt[('L', w, 'up')] = ('R', i); nxt[('L', w+1, 'down')] = ('R', i+1); nxt[('R', i, 'up')] = ('L', w); nxt[('R', i+1, 'down')] = ('L', w+1)
    def follow(side, g, came):                                     # came: the end of the gap we entered from; leave by the other end
        while True:
            seen.add((side, g))
            if came == 'low':
                if g == n: return ('exit', side)
                side2, g2 = nxt[(side, g, 'up')]; side, g, came = side2, g2, 'high'
            else:
                if g == 0: return ('message', side)
                side2, g2 = nxt[(side, g, 'down')]; side, g, came = side2, g2, 'low'
    end = follow('L', n, 'high'); follow('R', n, 'high'); follow('L', 0, 'low'); follow('R', 0, 'low'); c = 0
    for s in 'LR':
        for g in range(n+1):
            if (s, g) in seen: continue
            c += 1; side, h, came = s, g, 'low'; first = True
            while first or (side, h, came) != (s, g, 'low'):
                first = False; seen.add((side, h)); side2, g2 = nxt[(side, h, 'up' if came == 'low' else 'down')]; came = 'high' if came == 'low' else 'low'; side, h = side2, g2
    return c, end[0] == 'message'
def brute(p, q, d):
    """the block between two orders, summed over every hidden move of every wall. returns what multiplies the message"""
    w = np.exp(2j*np.pi/d); X = np.roll(np.eye(d), 1, axis=0); Zc = np.diag(w**np.arange(d)); M = [np.linalg.matrix_power(X, a)@np.linalg.matrix_power(Zc, b)/d for a in range(d) for b in range(d)]
    out = np.zeros((d, d), complex); msg = Zc
    for c in product(range(d*d), repeat=len(p)):
        L = R = np.eye(d)
        for i in p: L = M[c[i]]@L
        for i in q: R = M[c[i]]@R
        out += L@msg@R.conj().T
    k = np.trace(msg.conj().T@out)/d; assert np.linalg.norm(out-k*msg) < 1e-9; return k.real
if __name__ == '__main__':
    print("PART 1  rule against a direct sum over every hidden move"); bad = 0; tot = 0
    for d, n, m in ((2, 2, 4), (2, 3, 30), (2, 4, 60), (2, 5, 25), (3, 2, 4), (3, 3, 25)):
        for _ in range(m):
            p, q = rng.permutation(n), rng.permutation(n); r, ok = rule(graph(p, q)); inv = np.argsort(p); q2 = [int(inv[w]) for w in q]
            lp, ok2 = loops(q2, n); b = brute(p, q, d); tot += 1; bad += abs(b - (float(d)**-r if ok else 0)) > 1e-9 or ok != ok2
    print(f"  {tot} random pairs of orders, 2 and 3 inner states, 2 to 5 walls: {bad} disagreements")
    print("\nPART 2  all orders of n walls against one of them")
    for n in range(1, 9):
        C = Counter()
        for q in permutations(range(n)): r, ok = rule(graph(range(n), q)); C[(r, ok)] += 1
        T = sum(C.values()); P = sum(v for (r, ok), v in C.items() if ok); print(f"  n={n}: orders that open the walls {P} of {T} = {Fraction(P, T)} = {P/T:.5f}; by rank " + ", ".join(f"{r}: {C[(r, True)]}/{C[(r, True)]+C[(r, False)]}" for r in sorted({k[0] for k in C})))
    print("\nPART 3  every order side by side, how well two opposite messages are told apart (two inner states)")
    for n in range(2, 8):
        S = list(permutations(range(n))); 
        if n < 7:
            val = {q: (2.**-rule(graph(range(n), q))[0] if rule(graph(range(n), q))[1] else 0.) for q in S}; inv = [tuple(np.argsort(p)) for p in S]
            M = np.array([[val[tuple(a[x] for x in q)] for q in S] for a in inv]); print(f"  n={n}: {np.abs(np.linalg.eigvalsh(M)).sum()/len(S):.6f}   largest single share {np.linalg.eigvalsh(M)[-1]/len(S):.6f}", flush=True)
