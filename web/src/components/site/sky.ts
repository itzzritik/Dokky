// A sea-coloured sky: drifting cloud deck lit from below, a low sun and three headlands, drawn in one fragment shader.
// The stills in ./sky are its frame at START, without grain, shown until the live sky takes over from them:
// change the shader, a mood, a sky or START and render them again, or the sky jumps when it comes alive.

export const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

// The scene is laid out from the sun, 70% across, so a box of any width shows a slice of one landscape and the stills,
// cropped at the sides, line up with it. ANCHOR puts the sun where it sat in the hero at 1440px.
export const FRAG = `
precision highp float;
const float ANCHOR=1.138;
uniform vec2 uRes;
uniform float uTime;
uniform float uSeed;
uniform float uGrain;
uniform vec2 uPtr;
uniform vec3 uTop;
uniform vec3 uMid;
uniform vec3 uLow;
uniform vec3 uSun;
uniform vec3 uRidge;

float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
	return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),u.x),u.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+vec2(13.7,7.1);a*=.5;}return s;}
float ridge(float x,float f,float s){return fbm(vec2(x*f+s,s*1.7))+.35*noise(vec2(x*f*.31+s*2.,3.))-.17;}

void main(){
	vec2 uv=gl_FragCoord.xy/uRes;
	float asp=uRes.x/uRes.y;
	vec2 p=vec2((uv.x-.7)*asp+ANCHOR,uv.y);
	float px=1.5/uRes.y;
	float hz=.3;

	float t=smoothstep(hz-.06,1.,uv.y);
	vec3 sky=mix(uLow,uMid,smoothstep(0.,.42,t));
	sky=mix(sky,uTop,smoothstep(.34,1.,t));

	vec2 sunP=vec2(ANCHOR,hz+.015);
	float sd=length((p-sunP)*vec2(1.,1.7));
	sky+=uSun*(.5*exp(-sd*3.4)+.22*exp(-sd*1.15));

	vec2 cp=vec2(p.x*1.05+uTime*.011+uSeed,(uv.y-hz)*3.4);
	float warp=fbm(cp*1.3+vec2(0.,uTime*.004));
	float c=fbm(cp*vec2(1.,2.)+warp*1.35);
	float cover=smoothstep(.46,.76,c)*smoothstep(hz+.01,hz+.2,uv.y);
	float lit=mix(.42,1.,smoothstep(1.,.25,uv.y));
	vec3 warm=mix(uSun,vec3(.84,.97,1.),.4);
	vec3 shade=uTop*.5+vec3(.07,.05,.09);
	vec3 cloud=mix(shade,warm,lit*(.5+.5*smoothstep(.56,.88,c)));
	sky=mix(sky,cloud,cover*.88);

	vec2 hp=vec2(p.x*1.5-uv.y*.55-uTime*.006+uSeed*3.,uv.y*6.5);
	float cirrus=fbm(hp+1.6*fbm(hp*.6+19.));
	float high=smoothstep(.5,.82,cirrus)*smoothstep(hz+.2,.8,uv.y);
	sky=mix(sky,mix(uSun,vec3(.88,1.,.96),.5),high*.7);

	vec3 col=sky;
	vec3 haze=mix(uLow,uMid,.45);
	float glow=exp(-abs(p.x-sunP.x)*1.3);

	float h1=hz+.05+.13*(ridge(p.x+uPtr.x*.004,1.3,uSeed+3.)-.5);
	float m1=smoothstep(h1+px,h1-px,uv.y);
	col=mix(col,mix(uRidge,haze,.62),m1);

	float h2=hz-.035+.17*(ridge(p.x+uPtr.x*.009,2.1,uSeed+11.)-.5);
	float m2=smoothstep(h2+px,h2-px,uv.y);
	vec3 r2=mix(uRidge,haze,.3)+uSun*.3*glow*smoothstep(h2-.03,h2,uv.y);
	col=mix(col,r2,m2);

	float h3=hz-.13+.2*(ridge(p.x+uPtr.x*.018,3.3,uSeed+23.)-.5)+.02*noise(vec2(p.x*38.,2.));
	float m3=smoothstep(h3+px,h3-px,uv.y);
	float scrub=fbm(vec2(p.x*24.,uv.y*60.));
	vec3 r3=uRidge*(.55+.6*scrub)+uSun*.22*glow*smoothstep(h3-.025,h3,uv.y);
	r3+=uSun*.1*smoothstep(.62,.8,scrub)*smoothstep(0.,h3,uv.y);
	col=mix(col,r3,m3);

	col+=(hash(gl_FragCoord.xy+uTime)-.5)*.035*uGrain;
	gl_FragColor=vec4(col,1.);
}`;

export const MOODS = {
  lagoon: {
    top: "#0d3b66",
    mid: "#1b8fa6",
    low: "#a8ecdf",
    sun: "#74e8e1",
    ridge: "#062635",
  },
  deep: {
    top: "#041c2c",
    mid: "#0a4e66",
    low: "#22b8cc",
    sun: "#74e8e1",
    ridge: "#021017",
  },
  dawn: {
    top: "#3a6ea5",
    mid: "#7fc8d6",
    low: "#e3f6ec",
    sun: "#ffe9b8",
    ridge: "#173847",
  },
  mist: {
    top: "#23404f",
    mid: "#5b93a0",
    low: "#cfe6e2",
    sun: "#dffcf5",
    ridge: "#10242d",
  },
  storm: {
    top: "#0c1f2e",
    mid: "#2c5a70",
    low: "#8fb9c2",
    sun: "#9fe0e6",
    ridge: "#08141c",
  },
};

export type Mood = keyof typeof MOODS;

/** Each demo's sky. */
export const SKIES = {
  drives: { mood: "deep", seed: 2.1 },
  health: { mood: "mist", seed: 7.9 },
  hero: { mood: "lagoon", seed: 0.3 },
  sync: { mood: "storm", seed: 11.3 },
  transfers: { mood: "dawn", seed: 4.7 },
} as const satisfies Record<string, { mood: Mood; seed: number }>;

export type Sky = keyof typeof SKIES;

/** The shader's clock when the sky first shows: the stills are this frame, and the live sky starts from it. */
export const START = 40;

/** The stills' sizes. Each is wider than any box it fills, so it only ever crops at the sides, as the shader does. */
export const STILLS = {
  narrow: { height: 1200, width: 1440 },
  wide: { height: 1000, width: 2600 },
};

export const hex = (value: string): [number, number, number] =>
  [1, 3, 5].map((i) => Number.parseInt(value.slice(i, i + 2), 16) / 255) as [
    number,
    number,
    number,
  ];
