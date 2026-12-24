import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@virtari-packages/core';
import '@virtari-packages/tokens';
import '@virtari-packages/react-slider/styles';
import '@virtari-packages/react-progress/styles';
import '@virtari-packages/react-separator/styles';
import '@virtari-packages/react-avatar/styles';
import '@virtari-packages/react-chip/styles';
import '@virtari-packages/react-toggle/styles';
import '@virtari-packages/react-button/styles';
import '@virtari-packages/react-button-group/styles';
import '@virtari-packages/react-checkbox/styles';
import '@virtari-packages/react-radio-group/styles';
import { Slider } from '@virtari-packages/react-slider';
import { Progress } from '@virtari-packages/react-progress';
import { Separator } from '@virtari-packages/react-separator';
import { Avatar } from '@virtari-packages/react-avatar';
import { Chip, ChipLabel, ChipRemove } from '@virtari-packages/react-chip';
import { Toggle } from '@virtari-packages/react-toggle';
import { Button } from '@virtari-packages/react-button';
import { ButtonGroup } from '@virtari-packages/react-button-group';
import { CheckboxGroup, CheckboxField } from '@virtari-packages/react-checkbox';
import { RadioGroup, RadioCard } from '@virtari-packages/react-radio-group';
import { Text } from '@virtari-packages/react-text';

const pixel='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E';
const Icon=()=> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16" stroke="currentColor"/></svg>;
const wait=()=>new Promise(resolve=>setTimeout(resolve,300));
const near=(a:number,b:number)=>Math.abs(a-b)<1;
let removed=0, chipClicks=0;

async function run() {
 await document.fonts.ready; await wait();
 const checks:string[]=[];
 const check=(ok:boolean,label:string)=>checks.push(`${ok?'PASS':'FAIL'} ${label}`);
 const $=(selector:string)=>document.querySelector<HTMLElement>(selector)!;
 const thumbs=(id:string)=>[...document.querySelectorAll<HTMLElement>(`#${id} [role="slider"]`)];

 check(thumbs('single')[0].getAttribute('aria-label')==='Volume'&&!$('#single').hasAttribute('aria-label'),'Slider name reaches its thumb');
 check(thumbs('labelled')[0].getAttribute('aria-labelledby')==='slider-label','Slider aria-labelledby reaches its thumb');
 check($('#range').getAttribute('role')==='group'&&$('#range').getAttribute('aria-label')==='Price'&&thumbs('range').map(t=>t.getAttribute('aria-label')).join()==='Minimum,Maximum','Range slider names the group and both thumbs');
 check(thumbs('custom').map(t=>t.getAttribute('aria-label')).join()==='From,To','thumbLabels override default thumb names');
 check(thumbs('plain').length===1&&new FormData($('form') as HTMLFormElement).getAll('plain').join()==='0','Uncontrolled slider without a value has one thumb and one form entry');
 const v=$('#vertical').getBoundingClientRect(),track=$('#vertical .vds-slider-track').getBoundingClientRect(),thumb=thumbs('vertical')[0].getBoundingClientRect();
 check(near(v.height,160)&&near(track.height,160)&&near(thumb.x+thumb.width/2,track.x+track.width/2)&&near(thumb.y+thumb.height/2,track.y+track.height/2),'Vertical slider fills its height and centers its thumb');

 const bar=$('#max'),fill=$('#max .vds-progress-indicator');
 check(near(fill.getBoundingClientRect().right-bar.getBoundingClientRect().left,bar.getBoundingClientRect().width/2)&&bar.textContent==='50%'&&bar.getAttribute('aria-valuetext')==='50%','Progress fill and label respect max');
 check($('#over').dataset.state==='indeterminate'&&!$('#over').textContent,'Out-of-range progress does not paint a false percentage');
 for(const id of ['max','rtl-progress']) {
  const box=document.getElementById(id)!.getBoundingClientRect(),label=$(`#${id} .vds-progress-label`).getBoundingClientRect();
  check(near(label.x+label.width/2,box.x+box.width/2),`${id} label is centered`);
 }

 const separator=$('#separator');
 check(separator?.dataset.kind==='or'&&document.getElementById(separator.getAttribute('aria-labelledby')!)?.textContent==='Or','Labelled separator keeps native props and its name');
 check($('#avatar img')?.getAttribute('alt')==='AB','Avatar image always has alternative text');
 $('#disabled-remove').click(); $('#disabled-chip').click();
 check(removed===0&&chipClicks===0&&($('#disabled-remove') as HTMLButtonElement).disabled,'Disabled chip disables its actions');
 $('#enabled-remove').click(); check(removed===1,'Enabled chip can be removed');
 const toggle=$('#text-toggle'),iconToggle=$('#icon-toggle').getBoundingClientRect();
 check([...toggle.children].every(child=>{const a=child.getBoundingClientRect(),b=toggle.getBoundingClientRect();return a.left>=b.left&&a.right<=b.right;})&&toggle.clientWidth>60,'Icon and text toggle contains its label');
 check(near(iconToggle.width,iconToggle.height),'Icon-only toggle stays square');
 const last=getComputedStyle($('#loading-last'));
 check(parseFloat(last.borderInlineEndWidth)>0&&last.borderStartEndRadius!=='0px','Loading last button keeps the outer edge of an attached group');
 check(getComputedStyle($('#first')).borderInlineEndWidth==='0px','Inner attached edge stays collapsed');
 check($('#conditional').hasAttribute('data-icon-only'),'A false section does not affect icon-only geometry');
 const group=$('#checks');
 check(group.getAttribute('aria-describedby')!.split(' ').map(id=>document.getElementById(id)?.textContent).join('|')==='Extra help|Pick one','CheckboxGroup merges consumer help and error');
 const radio=$('#plan-pro');
 check(radio.getAttribute('aria-describedby')!.split(' ').map(id=>document.getElementById(id)?.textContent).join('|')==='For teams|Popular|$19','RadioCard describes badge and trailing content');
 $('#text-label').click(); check(document.activeElement?.id==='text-input','Text label targets its control');
 const failed=checks.filter(line=>line.startsWith('FAIL')).length;
 return checks.join('\n')+`\n${checks.length-failed} passed; ${failed} failed`;
}

function App(){
 const [report,setReport]=useState('Waiting for layout');
 useEffect(()=>{run().then(setReport,error=>setReport('FAIL '+error));},[]);
 return <main style={{padding:24,maxInlineSize:640,display:'grid',gap:16}}><h1>Small controls quality</h1><pre id="results">{report}</pre>
 <form style={{display:'grid',gap:16}}>
 <Slider id="single" aria-label="Volume" defaultValue={[50]}/><span id="slider-label">Brightness</span><Slider id="labelled" aria-labelledby="slider-label" defaultValue={[50]}/>
 <Slider id="range" aria-label="Price" defaultValue={[20,80]}/><Slider id="custom" thumbLabels={['From','To']} defaultValue={[20,80]}/><Slider id="plain" name="plain" aria-label="Plain"/>
 <div style={{blockSize:160}}><Slider id="vertical" orientation="vertical" aria-label="Level" defaultValue={[50]}/></div>
 </form>
 <Progress id="max" aria-label="Storage" value={25} max={50} size="xl" showLabel/><Progress id="over" aria-label="Over" value={120} size="xl" showLabel/>
 <div dir="rtl"><Progress id="rtl-progress" aria-label="RTL" value={50} size="xl" showLabel/></div>
 <Separator id="separator" data-kind="or" label="Or" decorative={false}/>
 <Avatar id="avatar" src={pixel} fallback="AB"/>
 <div><Chip disabled><ChipLabel>Locked</ChipLabel><ChipRemove id="disabled-remove" onClick={()=>removed++}/></Chip><Chip><ChipLabel>Open</ChipLabel><ChipRemove id="enabled-remove" onClick={()=>removed++}/></Chip><Chip asChild disabled><button id="disabled-chip" type="button" onClick={()=>chipClicks++}>Action</button></Chip></div>
 <div><Toggle id="text-toggle"><Icon/>Notifications</Toggle><Toggle id="icon-toggle" aria-label="Bold"><Icon/></Toggle></div>
 <ButtonGroup attached variant="outline"><Button id="first">One</Button><Button id="loading-last" loading>Two</Button></ButtonGroup>
 <Button id="conditional" aria-label="Add" leftSection={false}><Icon/></Button>
 <p id="extra">Extra help</p><CheckboxGroup id="checks" label="Options" error="Pick one" aria-describedby="extra"><CheckboxField label="A"/></CheckboxGroup>
 <RadioGroup aria-label="Plan"><RadioCard id="plan-pro" value="pro" label="Pro" description="For teams" badge="Popular" trailing="$19"/></RadioGroup>
 <Text as="label" id="text-label" htmlFor="text-input">Name</Text><input id="text-input"/>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
