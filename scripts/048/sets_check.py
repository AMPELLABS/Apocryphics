"""048. The shuffles that context directed swaps can sort and the pairs of orders that walls block, compared one by one for n = 2 to 6."""
import sys; sys.dont_write_bytecode=True
from itertools import permutations
from cds_check import ends
from walls_rule import graph, rule
for n in range(2,7):
    I=tuple(range(1,n+1)); S={p for p in permutations(I) if I in ends(p)}
    B={tuple(x+1 for x in q) for q in permutations(range(n)) if not rule(graph(range(n),q))[1]}
    inv=lambda p: tuple(p.index(i)+1 for i in I)
    print(n,len(S),len(B),"same set",S==B,"inverse",S=={inv(p) for p in B})
