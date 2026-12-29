"""048 part 2. The chance that two random orders open n walls. Exact counts, a proof in fractions, and one near match followed up."""
import numpy as np
from itertools import permutations
from fractions import Fraction as F
from math import comb, factorial
from collections import Counter
def opens(q):
    """walk of the proof. q is the second order, the first is 0..n-1, n stands for the outside. True when the outside and wall 0 share a cycle"""
    n = len(q); s = [0]*(n+1); s[n] = q[0]
    for a, b in zip(q, q[1:]+(n,)): s[a] = b
    x = n
    while True:
        x = s[(x-1) % (n+1)] if x else s[n]
        if x == 0: return True
        if x == n: return False
closed = lambda n: F(1, 2)*(1-F(1, n)) if n % 2 else F(1, 2)*(1+F(1, n))-F(1, n+2)
def proof(n):
    N = n+1; Ea = sum(F(1, j) for j in range(1, N+1)) - F((-1)**N, N*(N-1)); Eb = sum(F(1, j) for j in range(1, N+1)) + sum(F((-1)**(k-1), k*comb(N, k)) for k in range(1, N)); return F(1, 2)+(Ea-Eb)/2
from walls_rule import graph, rule
g = np.random.default_rng(1); print("walk against lights-out rule, disagreements in 3000 orders of 2 to 12 walls:", sum(opens(tuple(int(x) for x in q)) != rule(graph(range(len(q)), q))[1] for q in (g.permutation(int(g.integers(2, 13))) for _ in range(3000))))
for n in range(2, 10): c = sum(opens(q) for q in permutations(range(n))); print(f"  n={n}: counted {F(c, factorial(n))}, closed form {closed(n)}, {'same' if F(c, factorial(n)) == closed(n) else 'DIFFERENT'}")
print("closed form equals the character sum for every n from 2 to 300:", all(closed(n) == proof(n) for n in range(2, 301)))
for n in (15, 40, 101): s = [opens(tuple(int(x) for x in g.permutation(n))) for _ in range(40000)]; print(f"  n={n}: 40000 random orders {np.mean(s):.4f}, closed form {float(closed(n)):.4f}")
print("near match: odd n gives half of (1 - 1/n), the number of the circle in 047. How many of the n rotations of one order open the walls")
for n in range(2, 9): C = Counter(sum(opens(q[i:]+q[:i]) for i in range(n)) for q in permutations(range(n)) if q[0] == 0); print(f"  n={n}: {dict(sorted(C.items()))}, half of n-1 is {(n-1)/2}")
