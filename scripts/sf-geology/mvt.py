"""Minimal Mapbox Vector Tile decoder (read-only)."""
import struct
def vi(b,i):
    r=s=0
    while True:
        c=b[i];i+=1;r|=(c&127)<<s
        if c<128:return r,i
        s+=7
def fields(b):
    i=0;n=len(b)
    while i<n:
        k,i=vi(b,i);w=k&7
        if w==0:v,i=vi(b,i)
        elif w==2:
            l,i=vi(b,i);v=b[i:i+l];i+=l
        elif w==1:v=b[i:i+8];i+=8
        elif w==5:v=b[i:i+4];i+=4
        yield k>>3,v
def packed(b):
    i=0;o=[]
    while i<len(b):
        v,i=vi(b,i);o.append(v)
    return o
zz=lambda n:(n>>1)^-(n&1)
def value(b):
    for f,v in fields(b):
        if f==1:return v.decode('utf8','replace')
        if f==2:return struct.unpack('<f',v)[0]
        if f==3:return struct.unpack('<d',v)[0]
        if f==4:return v if v<1<<63 else v-(1<<64)
        if f==5:return v
        if f==6:return zz(v)
        if f==7:return bool(v)
def geom(g,t):
    x=y=0;i=0;parts=[];cur=[]
    while i<len(g):
        c=g[i];i+=1;op=c&7;n=c>>3
        if op==7:
            if cur:cur.append(cur[0])
            continue
        for _ in range(n):
            x+=zz(g[i]);y+=zz(g[i+1]);i+=2
            if op==1:
                cur=[(x,y)];parts.append(cur)
            else:cur.append((x,y))
    return parts
def decode(b):
    out={}
    for f,v in fields(b):
        if f!=3:continue
        name='';keys=[];vals=[];feats=[];ext=4096
        for g,w in fields(v):
            if g==1:name=w.decode()
            elif g==2:feats.append(w)
            elif g==3:keys.append(w.decode())
            elif g==4:vals.append(value(w))
            elif g==5:ext=w
        L=[]
        for ft in feats:
            tg=[];ty=0;ge=[];fid=None
            for g,w in fields(ft):
                if g==1:fid=w
                elif g==2:tg=packed(w)
                elif g==3:ty=w
                elif g==4:ge=packed(w)
            L.append(dict(id=fid,type=ty,props={keys[tg[i]]:vals[tg[i+1]] for i in range(0,len(tg),2)},geom=geom(ge,ty)))
        out[name]=dict(extent=ext,features=L)
    return out
