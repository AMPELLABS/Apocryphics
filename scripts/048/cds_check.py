"""048 part 3. The same count in genetics. A context directed swap (cds) takes two pointers that appear in the order p q p q and exchanges the
two stretches they flank. Entry x carries the pointer (x-1, x) on its left side and (x, x+1) on its right side. Counted here by actually sorting."""
from itertools import permutations
from math import factorial
from functools import lru_cache
def moves(P):
    n = len(P); L = []                                              # pointer marks in reading order, with the cut position each one sits at
    for i, x in enumerate(P):
        if x > 1: L.append((x-1, i))                                # left pointer of x sits just before position i
        if x < n: L.append((x, i+1))                                # right pointer of x sits just after position i
    at = {}
    for k, (p, c) in enumerate(L): at.setdefault(p, []).append((k, c))
    ps = sorted(at)
    for a in ps:
        for b in ps:
            (a1, ca1), (a2, ca2) = at[a]; (b1, cb1), (b2, cb2) = at[b]
            if a1 < b1 < a2 < b2: yield P[:ca1] + P[ca2:cb2] + P[cb1:ca2] + P[ca1:cb1] + P[cb2:]
@lru_cache(None)
def ends(P):
    """every place where repeated swapping can stop"""
    out = set(); any_ = False
    for Q in moves(P):
        if Q != P: any_ = True; out |= ends(Q)
    return frozenset(out) if any_ else frozenset([P])
if __name__ == '__main__':
    closed = lambda n: factorial(n)*(n-1)//(2*n) if n % 2 else factorial(n)*(n*n+n+2)//(2*n*(n+2))
    for n in range(1, 9):
        I = tuple(range(1, n+1)); s = mixed = 0
        for P in permutations(I): e = ends(P); s += I in e; mixed += (I in e and len(e) > 1)
        print(f"  n={n}: sorted by cds {s} of {factorial(n)}; n! minus the wall count {factorial(n)-closed(n)}; sorted by some routes and not others {mixed}", flush=True)
        ends.cache_clear()
