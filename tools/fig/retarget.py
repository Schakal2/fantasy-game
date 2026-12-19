import sys, json, base64
from rig import *
SRC='../dl/gltf-universal-animation-library/glTF/AnimationLibrary_Godot_Standard.gltf'
MAP={'Body':'DEF-hips','Hips':'DEF-hips','Abdomen':'DEF-spine.001','Torso':'DEF-spine.003','Neck':'DEF-neck','Head':'DEF-head'}
for s_,t_ in [('L','L'),('R','R')]:
    MAP.update({f'Shoulder_{t_}':f'DEF-shoulder.{s_}',f'UpperArm_{t_}':f'DEF-upper_arm.{s_}',f'LowerArm_{t_}':f'DEF-forearm.{s_}',
      f'Fist_{t_}':f'DEF-hand.{s_}',f'UpperLeg_{t_}':f'DEF-thigh.{s_}',f'LowerLeg_{t_}':f'DEF-shin.{s_}',f'Foot_{t_}':f'DEF-foot.{s_}'})
CLIPS=sys.argv[2].split(',')
FPS=30
def slerp(a,b,t):
    d=np.dot(a,b)
    if d<0: b=-b; d=-d
    if d>0.9995: r=a+(b-a)*t; return r/np.linalg.norm(r)
    th=np.arccos(d); return (np.sin((1-t)*th)*a+np.sin(t*th)*b)/np.sin(th)
def sampler(s,ch,smp,t):
    ti=s.acc(smp.input)[:,0]; v=s.acc(smp.output)
    if t<=ti[0]: return v[0].astype(float)
    if t>=ti[-1]: return v[-1].astype(float)
    k=np.searchsorted(ti,t)-1; f=(t-ti[k])/(ti[k+1]-ti[k])
    if smp.interpolation=='STEP': f=0
    a,b=v[k].astype(float),v[k+1].astype(float)
    return slerp(a,b,f) if ch.target.path=='rotation' else a+(b-a)*f
src=G(SRC); tgt=G(sys.argv[1])
sT,sR,sS=src.world(src.T,src.R,src.S); tT,tR,tS=tgt.world(tgt.T,tgt.R,tgt.S)
hipScale=tT[tgt.idx['Body']][1]/sT[src.idx['DEF-hips']][1]
out={}
for a in src.g.animations:
    if a.name not in CLIPS: continue
    dur=max(src.acc(a.samplers[c.sampler].input)[-1,0] for c in a.channels)
    nf=max(2,int(round(dur*FPS))+1)
    tracks={}
    for f in range(nf):
        t=min(dur,f/FPS); T=list(src.T); R=list(src.R); S=list(src.S)
        for c in a.channels:
            v=sampler(src,c,a.samplers[c.sampler],t); n=c.target.node
            if c.target.path=='rotation': R[n]=v
            elif c.target.path=='translation': T[n]=v
            elif c.target.path=='scale': S[n]=v
        WT,WR,WS=src.world(T,R,S)
        # target world rotations
        TR=list(tgt.R); TT=list(tgt.T)
        TWR={}
        order=['Body','Hips','Abdomen','Torso','Neck','Head','Shoulder_L','UpperArm_L','LowerArm_L','Fist_L','Shoulder_R','UpperArm_R','LowerArm_R','Fist_R','UpperLeg_L','LowerLeg_L','UpperLeg_R','LowerLeg_R','Foot_L','Foot_R']
        for b in order:
            si=src.idx[MAP[b]]; ti_=tgt.idx[b]
            W=qmul(qmul(WR[si],qinv(sR[si])),tR[ti_])
            TWR[b]=W
        # local rotations: need parent world rotation in target with new rotations
        wr=list(tR)
        def pw(i):
            p=tgt.par[i]; return wr[p] if p>=0 else np.array([0,0,0,1.])
        for b in order:
            i=tgt.idx[b]
            if b.startswith('Foot'): continue
            TR[i]=qmul(qinv(pw(i)),TWR[b]); wr[i]=TWR[b]
            for j in range(tgt.n): pass
        # recompute worlds for positions
        hi=src.idx['DEF-hips']; bi=tgt.idx['Body']
        d=(WT[hi]-sT[hi])*hipScale
        pb=tgt.par[bi]; PT,PR,PS=tgt.world(TT,TR,tgt.S)
        TT[bi]=tgt.T[bi]+qrot(qinv(PR[pb]),d)
        PT,PR,PS=tgt.world(TT,TR,tgt.S)
        for side in 'LR':
            fi=tgt.idx['Foot_'+side]; p=tgt.par[fi]
            end=PT[tgt.idx['LowerLeg_%s_end'%side]]
            TT[fi]=qrot(qinv(PR[p]),end-PT[p])
            TR[fi]=qmul(qinv(PR[p]),TWR['Foot_'+side])
        for b in order:
            i=tgt.idx[b]; tracks.setdefault(b+'.q',[]).append(TR[i])
        for b in ['Body','Foot_L','Foot_R']:
            tracks.setdefault(b+'.p',[]).append(TT[tgt.idx[b]])
    clip={'d':float(dur),'n':nf,'t':{}}
    for k,v in tracks.items():
        arr=np.array(v,dtype=np.float32)
        if k.endswith('.q'):
            for i in range(1,len(arr)):
                if np.dot(arr[i],arr[i-1])<0: arr[i]=-arr[i]
            q=np.round(np.clip(arr,-1,1)*32767).astype(np.int16)
        else:
            q=np.round(arr*1000).astype(np.int16)  # mm
        clip['t'][k]=base64.b64encode(q.tobytes()).decode()
    out[a.name]=clip
    print(a.name,round(dur,2),nf,file=sys.stderr)
json.dump(out,open(sys.argv[3],'w'),separators=(',',':'))
