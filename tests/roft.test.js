import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {findRoute,expandEdges} from '../shared/router.js';
import {validateNetwork,resolveStation} from '../shared/network.js';
import {stationWarnings} from '../shared/editor-warnings.js';
import {edgeDefaults,stationDistanceKm} from '../shared/editor-defaults.js';
import {octilinearPoints,mapPaths,roundedPath} from '../shared/map-geometry.js';
const load=id=>JSON.parse(fs.readFileSync(new URL(`../public/data/${id}.json`,import.meta.url)));
const options={horseSpeedClass:'_NEX',enableExpressCarts:0};
for(const id of ['ftmc','ftmc_preview']){
  test(`${id}: unified L6 default loop and same-platform Camel cart`,()=>{
    const full=load(id),d={...full,edges:full.edges.filter(e=>e.lineId==='L6'||e.fromLine?.startsWith('L6:')&&e.toLine?.startsWith('L6:'))};
    assert.equal(d.lines.L6N,undefined);assert.equal(d.lines.YYL2,undefined);
    assert.ok(full.edges.every(e=>![e.lineId,e.fromLine,e.toLine,e.direction,e.reverseDirection].some(v=>/L6N|YYL2/.test(v||''))),'No obsolete route/direction references remain');
    const normal=findRoute(d,'RS','CMI',{...options,criteria:'transfers'});
    assert.deepEqual(normal.steps.map(e=>e.to),['CH','NSV','CMI']);assert.equal(normal.transfers,0);
    const shortcut=findRoute(d,'RS','CMI',options);
    assert.deepEqual(shortcut.steps.map(e=>e.to),['CH','CH','CMI']);assert.equal(shortcut.steps[1].kind,'transfer');assert.equal(shortcut.transfers,1);
    assert.equal(shortcut.steps[1].fromLine,'L6:L6_N');assert.equal(shortcut.steps[1].toLine,'L6:L6_CAMEL');
    for(const [from,to,expected] of [['CMI','SHV',['CH','RS','CP','NH','OC','RLR','NHT','FP','SVM','SHV']],['NSV','SHV',['CH','RS','CP','NH','OC','RLR','NHT','FP','SVM','SHV']]]){
      const r=findRoute(d,from,to,options);assert.equal(r.success,true);assert.deepEqual(r.steps.map(e=>e.to),expected);assert.equal(r.steps.some(e=>e.kind==='transfer'),false);assert.equal(r.segments.length,1);
    }
    // Force entry onto the default north loop and verify it continues south without changing carts.
    const loopStart={id:'loop-entry',kind:'ride',from:'NV',to:'NSV',lineId:'L6',direction:'L6_N',bidirectional:false,metrics:{timeSec:0,distanceKm:0,price:0}};
    const loop=findRoute({...d,edges:[...d.edges,loopStart]},'NV','RS',options);
    assert.deepEqual(loop.steps.map(e=>e.to),['NSV','CMI','CH','RS']);
    // Force the special cart to arrive at Camel Island and verify the opposite loop order.
    const special=findRoute({...d,edges:[...d.edges,{...loopStart,to:'CMI',direction:'L6_CAMEL'}]},'NV','RS',options);
    assert.deepEqual(special.steps.map(e=>e.to),['CMI','NSV','CH','RS']);
  });
  test(`${id}: Yin Yang branch shares one service and continues to the valley`,()=>{
    const full=load(id),d={...full,edges:full.edges.filter(e=>e.lineId==='YYL'||e.fromLine?.startsWith('YYL:')&&e.toLine?.startsWith('YYL:'))};
    for(const from of ['EP','YY02','YY03']){const r=findRoute(d,from,'YYV',options);assert.equal(r.success,true);assert.ok(r.steps.every(e=>e.lineId==='YYL'));}
    assert.equal(findRoute(d,'YYV','YY02',options).success,true);
  });
  test(`${id}: B1 passengers continue through, intermediate boarding is forbidden`,()=>{
    const full=load(id),d={...full,edges:full.edges.filter(e=>e.lineId==='B1')};
    const through=findRoute(d,'BX_SP','NSV',options);assert.equal(through.success,true);assert.ok(through.steps.some(e=>e.lineId==='B1'));assert.ok(through.steps.some(e=>e.lineId==='L7'));assert.equal(through.transfers,0);
    for(const station of ['GSC','SGP','DP','BC','ZC','FW','IB','PI','DB'])assert.equal(findRoute(d,station,'NSV',options).success,false,station);
    assert.equal(findRoute(d,'GSC','NV',options).success,false);
    for(const e of full.edges.filter(e=>e.lineId==='B1'&&e.displayLineId==='L7'&&e.from!=='NV'&&e.to!=='NV')){
      assert.equal(e.boardingAllowed,false);
      const local=expandEdges(full,options).find(v=>v.lineId==='L7'&&v.from===e.from&&v.to===e.to);
      assert.equal(e.metrics.timeSec,local.timeSec);assert.ok(e.variants.every(v=>v.timeSec===local.timeSec));
    }
    assert.ok(findRoute(full,'GSC','NSV',options).steps.filter(e=>e.kind==='ride').every(e=>e.lineId==='L7'));
  });
  test(`${id}: Beno coverage, Nether relocation and generated octilinear layout`,()=>{
    const d=load(id),gate=d.stations.GH.position;
    for(const station of ['NX01','NX01U'])assert.ok(Math.hypot(d.stations[station].position.x-gate.x,d.stations[station].position.y-gate.y)<150);
    assert.ok(d.sources.beno.matchedStations>=280);assert.ok(d.sources.beno.tracedEdges>400);
    // Editable anchors need not be octilinear; the renderer inserts the bends.
    for(const e of d.edges.filter(e=>e.kind!=='transfer')){const points=octilinearPoints([d.stations[e.from].position,...(e.points||[]),d.stations[e.to].position]);
      for(let i=1;i<points.length;i++){const dx=Math.abs(points[i].x-points[i-1].x),dy=Math.abs(points[i].y-points[i-1].y);assert.ok(dx===0||dy===0||dx===dy,`${e.id} has a non-45° segment`);}}
  });
  test(`${id}: circular extensions share main-line traces and retain through-running routes`,()=>{
    const d=load(id),families={ACL5:'ACL',ACL0:'ACL',SAL2:'SAL',SAL0:'SAL',RHL6:'RHL'};
    let shared=0;
    for(const edge of d.edges.filter(e=>families[e.lineId])){
      const main=families[edge.lineId],counterpart=d.edges.find(e=>e.lineId===main&&((e.from===edge.from&&e.to===edge.to)||(e.from===edge.to&&e.to===edge.from)));
      if(!counterpart){assert.equal(edge.displayLineId,undefined);continue;}
      shared++;assert.equal(edge.displayLineId,main);
      assert.deepEqual(edge.points,counterpart.from===edge.from?counterpart.points:counterpart.points.toReversed(),edge.id);
      const paths=mapPaths(d,[edge,counterpart]);
      const canonical={...edge,from:counterpart.from,to:counterpart.to,points:counterpart.points};
      assert.equal(mapPaths(d,[canonical,counterpart]).get(edge.id),paths.get(counterpart.id));
    }
    assert.equal(shared,id==='ftmc'?9:15);
    for(const [prefix,from,to,expected]of [['ACL','SNM','AP',['AC05A','AC05','AP']],['ACL','TR','AC09',['AC10A','AC10','AC09']],['RHL','CO','RB',['RH06A','RH06','ULB','RH04','RH03','MG','RB']],...(id==='ftmc_preview'?[['SAL','RB','PR',['SE02A','SE02','PR']],['SAL','ZY_WS','SE09',['SE14','SE13','SE12','SE11','SE09']]]:[])]){
      const r=findRoute({...d,edges:d.edges.filter(e=>e.lineId?.startsWith(prefix))},from,to,options);
      assert.equal(r.success,true);assert.deepEqual(r.steps.map(e=>e.to),expected);assert.equal(r.transfers,0);
      if(prefix==='RHL')assert.deepEqual(r.steps.map(e=>e.lineId),['RHL6','RHL6','RHL','RHL','RHL','RHL','RHL']);
      else assert.ok(r.steps.every(e=>e.lineId===prefix));
    }
  });
}
test('alighting restriction cannot be bypassed by a station transfer; reverse restrictions work',()=>{
  const full=load('ftmc'),ride=(id,from,to,lineId,extra={})=>({id,from,to,lineId,kind:'ride',direction:'E',reverseDirection:'W',bidirectional:true,metrics:{timeSec:10,distanceKm:0,price:0},...extra});
  const restricted=ride('restricted','GSC','NSV','B1',{boardingAllowed:false,reverseBoardingAllowed:false});
  const transfer={id:'transfer',from:'GSC',to:'GSC',kind:'transfer',fromLine:'L1',toLine:'B1',bidirectional:true,metrics:{timeSec:1,distanceKm:0,price:0}};
  const d={...full,edges:[ride('feeder','NV','GSC','L1'),restricted,transfer]};
  assert.equal(findRoute(d,'NV','NSV',options).success,false);assert.equal(findRoute(d,'NSV','GSC',options).success,false);
  d.edges.push(ride('continuation','NV','GSC','B1'));
  assert.equal(findRoute(d,'NV','NSV',options).success,true);
  assert.ok(validateNetwork({...full,edges:[{...restricted,boardingAllowed:'no'}]}).length);
});
test('parallel paths split partial express/local overlaps and use rounded corners',()=>{
  const d={stations:{A:{position:{x:0,y:0}},B:{position:{x:100,y:0}},C:{position:{x:200,y:0}}},lines:{L1:{},L2:{}}};
  const edges=[{id:'local1',from:'A',to:'B',lineId:'L1'},{id:'local2',from:'B',to:'C',lineId:'L1'},{id:'express',from:'A',to:'C',lineId:'L2'}];
  const paths=mapPaths(d,edges,5);assert.match(paths.get('local1'),/-2\.5/);assert.match(paths.get('express'),/2\.5/);assert.notEqual(paths.get('express'),paths.get('local1'));
  assert.ok(roundedPath(octilinearPoints([{x:0,y:0},{x:100,y:50}])).includes(' Q '));
  const nearby={...d,stations:{...d.stations,D:{position:{x:0,y:1}},E:{position:{x:200,y:1}}}};
  const lanes=mapPaths(nearby,[edges[2],{id:'nearby',from:'D',to:'E',lineId:'L1'}],5);
  assert.match(lanes.get('nearby'),/M 0 -2/);assert.match(lanes.get('express'),/M 0 3/);
});
test('new connections infer existing opaque direction codes, XYZ mileage and transfer syntax',()=>{
  const d=load('ftmc');d.stations.NV.coordinates={x:0,y:0,z:0};d.stations.GSC.coordinates={x:300,y:400,z:0};d.stations.NSV.coordinates={x:600,y:800,z:0};
  d.edges=[{id:'existing',kind:'ride',from:'NV',to:'GSC',lineId:'L1',direction:'CUSTOM_EAST',reverseDirection:'CUSTOM_WEST',bidirectional:true,directionLabel:{zh:'往東'},metrics:{timeSec:10,distanceKm:.5,price:0}}];
  const defaults=edgeDefaults(d,{id:'new',kind:'ride',from:'GSC',to:'NSV',lineId:'L1',metrics:{timeSec:30,distanceKm:0,price:0}});
  assert.equal(defaults.direction,'CUSTOM_EAST');assert.equal(defaults.reverseDirection,'CUSTOM_WEST');assert.equal(defaults.metrics.distanceKm,.5);assert.equal(defaults.metrics.timeSec,30);
  const transfer=edgeDefaults(d,{id:'change',kind:'transfer',from:'NV',to:'NV',fromLine:'L1',toLine:'L7',metrics:{timeSec:5,distanceKm:5,price:0}});
  assert.equal(transfer.fromLine,'L1:CUSTOM_EAST');assert.equal(transfer.metrics.distanceKm,0);
  d.stations.GSC.coordinates=null;assert.equal(stationDistanceKm(d,'GSC','NSV'),0);
});


test('RoFT WS retains asymmetric dwell/travel times in both editions and every option profile',()=>{
  for(const id of ['ftmc','ftmc_preview']){
    const d=load(id);
    for(const horseSpeedClass of d.options.horseSpeeds)for(const enableExpressCarts of d.options.expressLevels)for(const transferCoef of d.options.transferCoefficients){
      const edges=expandEdges(d,{horseSpeedClass,enableExpressCarts,transferCoef}).filter(e=>e.lineId==='WS');
      assert.equal(edges.find(e=>e.from==='HEC'&&e.to==='WS05').timeSec,27.5);
      assert.equal(edges.find(e=>e.from==='WS05'&&e.to==='HEC').timeSec,30);
    }
  }
});

test('Preview RB and SE13 transfers cover the requested services with inherited symmetric timings',()=>{
  const d=load('ftmc_preview');
  const additions=[['RB','RHL6','SAL2',15],['RB','RHL6','L1',17.5],['RB','SAL','L1',17.5],['RB','SAL','RHL',15],['RB','SAL','RHL6',15],['SE13','SAL0','Z2:E',20],['SE13','SAL0','#SE13.4.N',15]];
  for(const [station,a,b,seconds]of additions){
    const matches=d.edges.filter(e=>e.kind==='transfer'&&e.from===station&&((e.fromLine===a&&e.toLine===b)||(e.fromLine===b&&e.toLine===a)));
    assert.equal(matches.length,1,`${station}: ${a} / ${b}`);const edge=matches[0];
    assert.equal(edge.to,station);assert.equal(edge.bidirectional,true);assert.equal(edge.metrics.timeSec,seconds);assert.equal(edge.reverseTimeSec,seconds);assert.equal(edge.delayWhenUnfamiliar,true);
    for(const coefficient of d.options.transferCoefficients){
      const expected=seconds*(.2*coefficient+.8)+(5/3)*(coefficient-1);
      for(const [fromLine,toLine]of [[a,b],[b,a]]){
        const metric={timeSec:0,distanceKm:0,price:0};
        const ride=(id,from,to,syntax)=>({id,kind:'ride',from,to,lineId:syntax.split(':')[0],direction:syntax.split(':')[1]||'TEST',bidirectional:false,delayWhenUnfamiliar:false,metrics:metric});
        const scoped={...d,edges:[ride('test-in','NV',station,fromLine),edge,ride('test-out',station,'FH',toLine)]};
        const result=findRoute(scoped,'NV','FH',{transferCoef:coefficient});assert.equal(result.success,true,`${station}: ${fromLine} -> ${toLine}`);assert.equal(result.steps[1].edgeId,edge.id);assert.ok(Math.abs(result.metrics.timeSec-expected)<1e-8);
      }
    }
  }
  assert.equal(d.edges.some(e=>e.kind==='transfer'&&e.from==='SE13'&&[e.fromLine,e.toLine].includes('SAL0')&&[e.fromLine,e.toLine].includes('Z2:W')),false,'Do not invent an unrestricted/westbound direct transfer');
});

test('Preview Notchland Subway Vermilion (NV/NVX) and Yellow (NY/NYX) lines, transfers and release isolation',()=>{
  const release=load('ftmc'),d=load('ftmc_preview');
  for(const lineId of ['NV','NVX','NY','NYX','#PV.B3F']){
    assert.equal(release.lines[lineId],undefined,`release must not include ${lineId}`);
    assert.ok(d.lines[lineId],`preview missing ${lineId}`);
  }
  assert.equal(release.stations.NV12,undefined);
  assert.match(d.lines.NV.names.en,/Vermilion Line/);
  assert.doesNotMatch(d.lines.NV.names.en,/Red Line/);
  assert.equal(d.lines.NV.color,'#ee8888');assert.equal(d.lines.NVX.color,'#f4aaaa');
  assert.equal(d.lines.NY.color,'#e8ee44');assert.equal(d.lines.NYX.color,'#f4ff66');
  assert.equal(d.lines['#PV.B3F'].interior,true);
  assert.deepEqual(d.stations.NV12.coordinates,{x:-930,y:42,z:450});
  assert.equal(d.stations.NV12.symbol,'I-5');
  assert.deepEqual(d.stations.NV12.codes,['NV-12','NY-12']);
  assert.equal(resolveStation(d,'NY12'),'NV12');
  assert.equal(resolveStation(d,'NV-12'),'NV12');
  assert.equal(resolveStation(d,'NY-12'),'NV12');
  assert.equal(resolveStation(d,'NV-10'),'NV');
  assert.equal(resolveStation(d,'NV-13'),'PV');
  assert.equal(resolveStation(d,'NY-13'),'PV');
  assert.equal(resolveStation(d,'NY-11'),'BX_SP');
  assert.equal(d.stations.BX_SP.symbol,'I-8');
  assert.equal(d.stations.NV.symbol,'M-7');
  assert.equal(d.stations.PV.symbol,'I-8');
  assert.equal(d.stations.NV11,undefined,'NV-11 under construction must not be added');

  // Express and commuter travel times (including 10s departure dwell) remain available under every expressLevel
  const expectedRides=[
    ['NV','NV12','NV','NV_N',52.5],['NV12','PV','NV','NV_N',30],['PV','NV12','NV','NV_S',27.5],['NV12','NV','NV','NV_S',55],
    ['NV','PV','NVX','NVX_N',52.5],['PV','NV','NVX','NVX_S',55],
    ['BX_SP','NV12','NY','NY_N',37.5],['NV12','PV','NY','NY_N',30],['PV','NV12','NY','NY_S',27.5],['NV12','BX_SP','NY','NY_S',40],
    ['BX_SP','PV','NYX','NYX_N',50],['PV','BX_SP','NYX','NYX_S',52.5]
  ];
  for(const enableExpressCarts of d.options.expressLevels){
    const expanded=expandEdges(d,{horseSpeedClass:'_NEX',enableExpressCarts,transferCoef:1});
    for(const [from,to,lineId,direction,sec] of expectedRides){
      const hit=expanded.find(e=>e.kind==='ride'&&e.from===from&&e.to===to&&e.lineId===lineId&&e.direction===direction);
      assert.ok(hit,`missing ride ${from}->${to} ${lineId}:${direction} at express=${enableExpressCarts}`);
      assert.equal(hit.timeSec,sec);
    }
  }

  // Scatsnow Community (NV12) same-level 5s transfers and cross-floor 17.5s transfers
  const nvny={...d,edges:d.edges.filter(e=>['NV','NVX','NY','NYX'].includes(e.lineId)||e.from==='NV12')};
  const nvToSp=findRoute(nvny,'NV','BX_SP',{horseSpeedClass:'_NEX',enableExpressCarts:0,transferCoef:1});
  assert.equal(nvToSp.success,true);assert.equal(nvToSp.transfers,1);assert.equal(nvToSp.metrics.timeSec,52.5+5+40);
  assert.deepEqual(nvToSp.steps.map(s=>s.kind==='transfer'?`${s.fromLine}->${s.toLine}`:`${s.from}->${s.to}:${s.lineId}`),['NV->NV12:NV','NV:NV_N->NY:NY_S','NV12->BX_SP:NY']);
  const spToNv=findRoute(nvny,'BX_SP','NV',{horseSpeedClass:'_NEX',enableExpressCarts:0,transferCoef:1});
  assert.equal(spToNv.success,true);assert.equal(spToNv.transfers,1);assert.equal(spToNv.metrics.timeSec,37.5+5+55);
  assert.deepEqual(spToNv.steps.map(s=>s.kind==='transfer'?`${s.fromLine}->${s.toLine}`:`${s.from}->${s.to}:${s.lineId}`),['BX_SP->NV12:NY','NY:NY_N->NV:NV_S','NV12->NV:NV']);

  // Express vs commuter routing on Notchland Subway
  const nvToPv=findRoute(nvny,'NV','PV',{horseSpeedClass:'_NEX',enableExpressCarts:-1,transferCoef:1});
  assert.equal(nvToPv.metrics.timeSec,52.5);assert.deepEqual(nvToPv.steps.map(s=>s.lineId),['NVX']);
  const pvToSp=findRoute(nvny,'PV','BX_SP',{horseSpeedClass:'_NEX',enableExpressCarts:-1,transferCoef:1});
  assert.equal(pvToSp.metrics.timeSec,52.5);assert.deepEqual(pvToSp.steps.map(s=>s.lineId),['NYX']);

  // Verify all 26 added transfers work in both directions under familiarity coefficients 1/4/7
  const transfers=[
    ['NV','L7','NV',15],['NV','L7','NVX',15],['NV','L1X','NV',12.5],['NV','L1X','NVX',12.5],
    ['NV','L1','NV',10],['NV','L1','NVX',10],['NV','#NV.2F','NV',20],['NV','#NV.2F','NVX',20],
    ['PV','#PV.B3F','L5',15],['PV','#PV.B3F','B1C',22.5],['PV','#PV.B3F','NV',20],['PV','#PV.B3F','NVX',20],
    ['PV','#PV.B3F','NY',15],['PV','#PV.B3F','NYX',15],['PV','NV','NY',25],['PV','NV','NYX',25],
    ['PV','NVX','NY',25],['PV','NVX','NYX',25],['BX_SP','B1','NY',25],['BX_SP','B1','NYX',25],
    ['NV12','NV:NV_N','NY:NY_S',5],['NV12','NV:NV_S','NY:NY_N',5],['NV12','NV:NV_N','NY:NY_N',17.5],
    ['NV12','NV:NV_S','NY:NY_S',17.5],['NV12','NV:NV_N','NV:NV_S',17.5,true],['NV12','NY:NY_N','NY:NY_S',17.5,true]
  ];
  for(const [station,a,b,seconds,sameLine] of transfers){
    const matches=d.edges.filter(e=>e.kind==='transfer'&&e.from===station&&((e.fromLine===a&&e.toLine===b)||(e.fromLine===b&&e.toLine===a)));
    assert.equal(matches.length,1,`${station}: ${a} / ${b}`);const edge=matches[0];
    assert.equal(edge.bidirectional,true);assert.equal(edge.metrics.timeSec,seconds);assert.equal(edge.reverseTimeSec,seconds);assert.equal(edge.delayWhenUnfamiliar,true);
    if(sameLine)assert.equal(edge.countsAsTransfer,true);
    for(const coefficient of d.options.transferCoefficients){
      const expected=seconds*(.2*coefficient+.8)+(5/3)*(coefficient-1);
      for(const [fromLine,toLine] of [[a,b],[b,a]]){
        const metric={timeSec:0,distanceKm:0,price:0};
        const ride=(id,from,to,syntax)=>({id,kind:'ride',from,to,lineId:syntax.split(':')[0],direction:syntax.split(':')[1]||'TEST',bidirectional:false,delayWhenUnfamiliar:false,metrics:metric});
        const scoped={...d,edges:[ride('t-in','FH',station,fromLine),edge,ride('t-out',station,'GB',toLine)]};
        const result=findRoute(scoped,'FH','GB',{transferCoef:coefficient});
        assert.equal(result.success,true,`${station}: ${fromLine} -> ${toLine}`);
        assert.equal(result.steps[1].edgeId,edge.id);
        assert.ok(Math.abs(result.metrics.timeSec-expected)<1e-8);
        if(sameLine)assert.equal(result.transfers,1);
      }
    }
  }
  const warned=new Set(stationWarnings(d).map(w=>w.station));
  for(const st of ['NV','NV12','PV','BX_SP'])assert.equal(warned.has(st),false,`unexpected warning on ${st}`);
});
