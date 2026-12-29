"""048 part 4. The signed count (entries may also be turned over). OEIS A260506 lists 1, 3, 18, 140, 1384, 16428, 228248 and says a third is expected.
Exact sum over partitions, from the zonal polynomials of the symmetric group, against the listed terms and a direct count."""
from fractions import Fraction as F
from functools import lru_cache
from itertools import permutations, product
from math import factorial
def corners(l):
    """addable boxes and removable boxes, places measured with 2 per step right and 1 per step down"""
    l = list(l); add = [(i, 2*x-i) for i, x in enumerate(l+[0]) if i == 0 or l[i-1] > x]; rem = [(i, 2*x-(i+1)) for i, x in enumerate(l) if i == len(l)-1 or l[i+1] < x]; return add, rem
def grow(l):
    """share a(l -> bigger) in p1 times the zonal polynomial of l"""
    add, rem = corners(l)
    for i, x in add:
        a = F(1)
        for _, y in rem: a *= x-y
        for k, z in add:
            if k != i: a /= x-z
        m = list(l)+[0]; m[i] += 1; yield tuple(v for v in m if v), a, x
def hook2(l):                                                       # hook product of the doubled shape
    d = [2*x for x in l]; c = [sum(1 for y in d if y > j) for j in range(d[0])] if d else []; h = 1
    for i, x in enumerate(d):
        for j in range(x): h *= x-j-1 + c[j]-i-1 + 1
    return h
H = lambda n: 2**n*factorial(n)
def ring(l):                                                        # zonal spherical function at one full ring
    n = sum(l); p = F(1)
    for i, x in enumerate(l):
        for j in range(x):
            if (i, j) != (0, 0): p *= 2*j-i
    return p/H(n-1)
def shapes(n):                                                       # the ring function vanishes once a third row has two boxes
    out = []
    for a in range(1, n+1):
        for b in range(0, min(a, n-a)+1):
            if b == 0 and a < n: continue
            out.append((a,)+((b,) if b else ())+(1,)*(n-a-b))
    return out
def rings_expected(N):
    """average number of rings of a random B against a full ring, and against a ring that leaves one pair out"""
    out = [F(0), F(0)]; left = {}
    for m in shapes(N-1):
        w = ring(m)/hook2(m)
        for l, a, _ in grow(m): left[l] = left.get(l, 0) + a*w
    for l in set(shapes(N)) | set(left):
        big = ring(l); small = F(H(N-1), H(N))*hook2(l)*left.get(l, 0)
        if big == 0: continue
        # derivative at x = 1 of the product of (x + place)
        pl = [2*j-i for i, x in enumerate(l) for j in range(x)]; z = [p for p in pl if p == -1]
        if len(z) > 1: continue
        d = F(1)
        for p in pl: d *= 1 if p == -1 else 1+p
        if not z: d *= sum(F(1, 1+p) for p in pl)
        c = F(H(N))*d/hook2(l); out[0] += c*big*big; out[1] += c*big*small
    return out
def count(n): full, less = rings_expected(n+1); return F(H(n))*(1-(less-full))/3
def direct(n):
    s = 0
    for q in permutations(range(1, n+1)):
        for g in product((1, -1), repeat=n):
            seq = [0]; [seq.extend((2*x-1, 2*x) if e > 0 else (2*x, 2*x-1)) for x, e in zip(q, g)]; seq.append(2*n+1); B = {}
            for i in range(0, 2*n+2, 2): B[seq[i]], B[seq[i+1]] = seq[i+1], seq[i]
            x = 0
            while True:                                             # from the start, along reality then desire, until the walk closes
                x = B[x]
                if x == 2*n+1: hit = True; break                     # reached the end, so start and end share a ring
                x = x+1 if x % 2 == 0 else x-1
                if x == 0: hit = False; break
                if x == 2*n+1: hit = True; break
            s += not hit
    return s
if __name__ == '__main__':
    print("listed in OEIS A260506   ", [1, 3, 18, 140, 1384, 16428, 228248]); print("counted directly, n to 6 ", [direct(n) for n in range(1, 7)])
    print("exact sum over partitions", [str(count(n)) for n in range(1, 15)])
    D = {}
    for n in range(1, 151): f, l = rings_expected(n+1); D[n] = f-l
    print("share = (1 + D)/3.  D(n) (n+1) at n = 10, 50, 150:", [round(float(D[n]*(n+1)), 5) for n in (10, 50, 150)], " share:", [round(float((1+D[n])/3), 6) for n in (10, 50, 150)])
    S = lambda n: D[n]+D[n+1]
    print("recurrence n(n+1)(n+3) S(n) + (6n^2+47n+63)/2 = 4(n+2)(n+3)(n+5) S(n+2) with S(n) = D(n) + D(n+1), found by fitting n up to 71, holds for every n to 147:",
          all(n*(n+1)*(n+3)*S(n) + F(6*n*n+47*n+63, 2) == 4*(n+2)*(n+3)*(n+5)*S(n+2) for n in range(1, 148)))
