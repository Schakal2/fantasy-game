import json, struct, numpy as np, pygltflib
def qmul(a,b):
    x1,y1,z1,w1=a; x2,y2,z2,w2=b
    return np.array([w1*x2+x1*w2+y1*z2-z1*y2, w1*y2-x1*z2+y1*w2+z1*x2, w1*z2+x1*y2-y1*x2+z1*w2, w1*w2-x1*x2-y1*y2-z1*z2])
def qinv(q): return np.array([-q[0],-q[1],-q[2],q[3]])/np.dot(q,q)
def qrot(q,v): return qmul(qmul(q,np.array([*v,0])),qinv(q))[:3]
class G:
    def __init__(s,path):
        g=pygltflib.GLTF2().load(path); s.g=g
        s.blob=g.binary_blob() if path.endswith('.glb') else open(path.replace('.gltf','.bin'),'rb').read()
        s.n=len(g.nodes); s.par=[-1]*s.n
        for i,nd in enumerate(g.nodes):
            for c in (nd.children or []): s.par[c]=i
        s.name=[nd.name for nd in g.nodes]; s.idx={n:i for i,n in enumerate(s.name)}
        s.T=[np.array(nd.translation or [0,0,0],float) for nd in g.nodes]
        s.R=[np.array(nd.rotation or [0,0,0,1],float) for nd in g.nodes]
        s.S=[np.array(nd.scale or [1,1,1],float) for nd in g.nodes]
    def acc(s,i):
        a=s.g.accessors[i]; bv=s.g.bufferViews[a.bufferView]
        nc={'SCALAR':1,'VEC3':3,'VEC4':4,'MAT4':16}[a.type]
        off=(bv.byteOffset or 0)+(a.byteOffset or 0)
        return np.frombuffer(s.blob,dtype=np.float32,count=a.count*nc,offset=off).reshape(a.count,nc) if a.componentType==5126 else None
    def world(s,T,R,S):
        WR=[None]*s.n; WT=[None]*s.n; WS=[None]*s.n
        def go(i):
            if WR[i] is not None: return
            p=s.par[i]
            if p<0: WR[i]=R[i]; WT[i]=T[i]; WS[i]=S[i]; return
            go(p); WR[i]=qmul(WR[p],R[i]); WT[i]=WT[p]+qrot(WR[p],WS[p]*T[i]); WS[i]=WS[p]*S[i]
        for i in range(s.n): go(i)
        return WT,WR,WS
