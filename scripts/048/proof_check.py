"""048 part 5. Checks each step of the proof on page 048 by itself: the two averages, the signed walk that exposes a random ring one join at a time, and the bound on its distance from one third."""
import random
from fractions import Fraction as F
from itertools import permutations
from math import comb, factorial
from signed import rings_expected
H = lambda n: sum(F(1, j) for j in range(1, n+1))
def cycles(p):
    seen, c = set(), 0
    for i in range(len(p)):
        c += i not in seen
        while i not in seen: seen.add(i); i = p[i]
    return c
def averages(n):
    N = n+1; X = [(i+1) % N for i in range(N)]; Xt = X[:]; Xt[0], Xt[n] = X[n], X[0]; a = b = same = 0
    for q in permutations(range(1, N)):
        ring = (0,)+q; Y = [0]*N
        for i in range(N): Y[ring[i]] = ring[(i+1) % N]
        C = [Y[X[i]] for i in range(N)]; a += cycles(C); b += cycles([Y[Xt[i]] for i in range(N)]); x = C[0]
        while x not in (0, n): x = C[x]
        same += x == n
    f = factorial(n); return F(a, f), F(b, f), F(same, f)
def walk(n, joins=None, rng=None):
    """first of the three marked ends 1, 2n, 2n+1 to be met from 0, exposing joins at random. exact when rng is None"""
    marked = (1, 2*n, 2*n+1); mate = {}
    for i in range(1, n+1): mate[2*i-1], mate[2*i] = 2*i, 2*i-1
    mate[0], mate[2*n+1] = 2*n+1, 0
    def step(e, mate):
        m = mate[e]; free = [y for y in mate if y not in (e, m)]
        if rng: free = [rng.choice(free)]
        out = [F(0)]*3
        for y in free:
            if y in marked: out[marked.index(y)] += F(1, len(free)); continue
            new = dict(mate) if not rng else mate; my = new[y]; del new[e], new[y]; new[m], new[my] = my, m
            for i, v in enumerate(step(y ^ 1, new)): out[i] += v/len(free)
        return out
    return step(0, mate)
if __name__ == '__main__':
    ok = True
    for n in range(2, 9):
        N = n+1; full = H(N)+sum(F((-1)**(k-1), k*comb(N, k)) for k in range(1, N)); less = H(N)-F((-1)**N, N*(N-1)); a, b, s = averages(n); ok &= (a, b) == (full, less) and s == F(1, 2)+(b-a)/2
    print("both averages and the splitting step, all orders for n = 2 to 8:", ok)
    ok = True
    for n in range(2, 7): f, l = rings_expected(n+1); w = walk(n); ok &= w[0] == (1+f-l)/3 and sum(w) == 1; print("  n =", n, "chance of meeting 1, 2n, 2n+1 first:", *w)
    print("the walk's chance of meeting 1 first equals the exact sum:", ok)
    bound = lambda n: (F(1, 2)+H(n)+H(n)**2/4)/n
    print("distance from one third against the proved bound:", [(n, round(float(abs((lambda t: t[0]-t[1])(rings_expected(n+1)))/3), 5), round(float(bound(n)), 3)) for n in (5, 10, 20, 40)])
