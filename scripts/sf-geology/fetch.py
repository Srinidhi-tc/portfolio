import sys,os,math,json,urllib.request,concurrent.futures as cf
D=sys.argv[1]
W,Ea,S,N=-122.552,-122.308,37.645,37.765
def t(lon,lat,z):
    n=2**z;return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def get(u,p=None):
    if p and os.path.exists(p):return open(p,'rb').read()
    b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-build-script/1.0'}),timeout=60).read()
    if b[:2]==b'\x1f\x8b':
        import gzip;b=gzip.decompress(b)
    if p:open(p,'wb').write(b)
    return b
tj=json.loads(get('https://tiles.openfreemap.org/planet'))
osm=tj['tiles'][0];print('osm',osm,tj.get('attribution'))
src={'rock':('https://tiles.macrostrat.org/carto/{z}/{x}/{y}.mvt',13),'osm':(osm,13),'osm12':(osm,12),'dem':('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',13)}
jobs=[]
for k,(u,z) in src.items():
    a,b=t(W,N,z),t(Ea,S,z)
    for x in range(int(a[0]),int(b[0])+1):
        for y in range(int(a[1]),int(b[1])+1):
            jobs.append((u.format(z=z,x=x,y=y),f'{D}/{k}_{z}_{x}_{y}.bin'))
print(len(jobs),'tiles')
with cf.ThreadPoolExecutor(4) as ex:
    r=list(ex.map(lambda j:len(get(*j)),jobs))
print('bytes',sum(r))
