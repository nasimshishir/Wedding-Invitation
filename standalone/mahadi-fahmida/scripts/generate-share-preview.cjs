const fs = require('node:fs');
const path = require('node:path').resolve(__dirname, '..');
const React = require(path + '/node_modules/react');
const { ImageResponse } = require(path + '/node_modules/next/og');
const h = React.createElement;
const asset = name => 'data:image/png;base64,' + fs.readFileSync(path + '/public/invitation/' + name).toString('base64');
const abs = { position: 'absolute', display: 'flex' };
(async () => {
const canvas = h('div', {style:{display:'flex',width:'100%',height:'100%',position:'relative',background:'#ead6b0',color:'#53321f',fontFamily:'RoyalHand'}},
 h('img',{src:asset('realistic-parchment.png'),style:{...abs,inset:0,width:1200,height:630,objectFit:'cover'}}),
 h('img',{src:asset('celebration.png'),style:{...abs,right:-5,top:0,width:540,height:630,objectFit:'cover',objectPosition:'center'}}),
 h('div',{style:{...abs,right:390,top:0,width:190,height:630,background:'linear-gradient(to right, #ead6b0 0%, rgba(234,214,176,0) 100%)'}}),
 h('div',{style:{...abs,inset:22,border:'1px solid rgba(132,89,44,.4)'}}),
 h('div',{style:{...abs,top:50,left:58,width:605,height:530,flexDirection:'column',alignItems:'center',justifyContent:'center'}},
  h('div',{style:{fontSize:28,letterSpacing:4,color:'#875e38',textTransform:'uppercase',marginBottom:23}},'Wedding Invitation'),
  h('div',{style:{fontFamily:'RoyalScript',fontSize:91,lineHeight:1.1}},'Mahadi'),
  h('div',{style:{fontSize:38,lineHeight:1.1,color:'#9a603c'}},'&'),
  h('div',{style:{fontFamily:'RoyalScript',fontSize:91,lineHeight:1.1,marginBottom:19}},'Fahmida'),
  h('div',{style:{fontSize:29}},'26 December 2026 · Cumilla'),
  h('div',{style:{fontSize:24,color:'#79553a',marginTop:9}},'Together with our families, we invite you'),
 ),
 h('img',{src:asset('realistic-seal.png'),style:{...abs,left:41,bottom:33,width:77,height:77,objectFit:'contain'}})
);
const response = new ImageResponse(canvas,{width:1200,height:630,fonts:[{name:'RoyalHand',data:fs.readFileSync(path+'/public/invitation/caveat.ttf'),weight:400},{name:'RoyalScript',data:fs.readFileSync(path+'/public/invitation/great-vibes.ttf'),weight:400}]});
fs.writeFileSync(path+'/public/invitation/share-preview.png',Buffer.from(await response.arrayBuffer()));
})();
