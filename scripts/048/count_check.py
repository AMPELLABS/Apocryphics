"""048. A separate check. The formula against a count from the cycle rule for n = 1 to 9, and signed shuffles sorted by really making the cds and cdr moves for n = 1 to 6."""
from itertools import permutations,product
from math import factorial as f
def share(p):
    n=len(p); X=lambda i:(i+1)%(n+1)
    cyc=list(p[::-1])+[0]; Y={cyc[i]:cyc[(i+1)%(n+1)] for i in range(n+1)}
    x=Y[X(0)]
    while x not in(0,n): x=Y[X(x)]
    return x==n
for n in range(1,10):
    s=sum(not share(p) for p in permutations(range(1,n+1)))
    F=f(n)*(n+1)//(2*n) if n%2 else f(n)*(n*n+3*n-2)//(2*n*(n+2))
    print(n,s,F,s==F)
# signed, real sorting: pointers with orientation
def mk(P):
    n=len(P);L=[]
    for i,x in enumerate(P):
        a=abs(x);l,r=(a-1,a),(a,a+1)
        # reading order pointer marks; orientation sign
        if x>0: seq=[(a-1,i),(a,i+1)]
        else: seq=[(a,i),(a-1,i+1)]
        for p,c in seq:
            if 0<p<n: L.append((p,c,x>0))
    return L
def moves(P):
    L=mk(P);at={}
    for k,(p,c,s) in enumerate(L): at.setdefault(p,[]).append((k,c,s))
    ps=list(at)
    for a in ps:
        (k1,c1,s1),(k2,c2,s2)=at[a]
        if s1!=s2: yield P[:c1]+tuple(-x for x in P[c1:c2][::-1])+P[c2:]
        else:
            for b in ps:
                (m1,d1,t1),(m2,d2,t2)=at[b]
                if t1==t2 and k1<m1<k2<m2: yield P[:c1]+P[c2:d2]+P[d1:c2]+P[c1:d1]+P[d2:]
from functools import lru_cache
import sys;sys.setrecursionlimit(10000)
def ends(P,memo):
    if P in memo:return memo[P]
    out=set();any_=False
    for Q in moves(P):
        if Q!=P: any_=True; out|=ends(Q,memo)
    memo[P]=frozenset(out) if any_ else frozenset([P]);return memo[P]
for n in range(1,7):
    memo={};I=tuple(range(1,n+1));s=mix=0
    for p in permutations(I):
        for g in product((1,-1),repeat=n):
            e=ends(tuple(a*b for a,b in zip(p,g)),memo); s+=I in e; mix+=I in e and len(e)>1
    print('signed',n,s,'mixed',mix)
