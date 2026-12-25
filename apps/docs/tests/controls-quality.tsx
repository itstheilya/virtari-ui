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
import { Alert, AlertContent, AlertTitle } from '../../../packages/react-alert/src/index';
import '../../../packages/react-alert/src/Alert.css';
import { Text, Heading } from '@virtari-packages/react-text';
import '@virtari-packages/react-text/styles';
import '@virtari-packages/react-text/heading/styles';
import { BottomNav, BottomNavItem } from '@virtari-packages/react-bottom-nav';
import '@virtari-packages/react-bottom-nav/styles';
import { SegmentedControl, SegmentedControlItem } from '@virtari-packages/react-segmented-control';
import '@virtari-packages/react-segmented-control/styles';
import { ColorPicker } from '@virtari-packages/react-color-picker';
import '@virtari-packages/react-color-picker/styles';

const pixel='data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/%3E';
const Icon=()=> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16" stroke="currentColor"/></svg>;
const tones=['primary','success','warning','danger','info'] as const;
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
 const locked=$('#locked'),lockedThumb=$('#locked-slider [role="slider"]');
 const stops=[...locked.querySelectorAll<HTMLElement>('*')].filter(el=>el.tabIndex>=0&&!el.matches(':disabled')&&!el.closest('legend'));
 check(stops.length===0,`Disabled fieldset leaves no tab stop (${stops.map(el=>el.className||el.getAttribute('role')).join(', ')})`);
 lockedThumb.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true,cancelable:true})); await wait();
 check(lockedThumb.getAttribute('aria-valuenow')==='50','Slider in a disabled fieldset ignores the keyboard');
 check(!$('#legend-slider [role="slider"]').hasAttribute('data-disabled'),'Slider in the legend of a disabled fieldset stays enabled');
 const dismiss=$('#dismiss'); dismiss.focus(); const keyboard=dismiss.matches(':focus-visible'); dismiss.click(); await wait(); await wait();
 check(!document.getElementById('notice')&&(keyboard?document.activeElement?.id==='after-notice':true),`Alert closed from the keyboard hands focus to the next control (${document.activeElement?.id||document.activeElement?.tagName})`);
 const focusChip=$('#focus-chip'); focusChip.focus();
 check(!focusChip.matches(':focus-visible')||getComputedStyle(focusChip).outlineStyle==='solid',`A chip that takes keyboard focus shows a ring (${getComputedStyle(focusChip).outlineStyle})`);
 focusChip.blur();
 const canvas=document.createElement('canvas'); canvas.width=canvas.height=1;
 const ctx=canvas.getContext('2d',{willReadFrequently:true})!;
 const lum=(...layers:string[])=>{ctx.clearRect(0,0,1,1);for(const color of layers){ctx.fillStyle=color;ctx.fillRect(0,0,1,1);}return [...ctx.getImageData(0,0,1,1).data].slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);};
 document.querySelectorAll<HTMLElement>('[data-contrast]').forEach(host=>{
  const under=getComputedStyle(host).backgroundColor;
  host.querySelectorAll<HTMLElement>('.vds-text,.vds-heading,.vds-chip,[aria-current] .vds-bottom-nav__label').forEach(el=>{
   const bar=el.closest<HTMLElement>('.vds-bottom-nav');
   const back=lum(under,...(bar?[getComputedStyle(bar).backgroundColor]:[])),front=lum(under,...(bar?[getComputedStyle(bar).backgroundColor]:[]),getComputedStyle(el).color);
   const ratio=(Math.max(back,front)+.05)/(Math.min(back,front)+.05);
   check(ratio>=4.5,`${host.dataset.contrast} ${el.dataset.tone??el.dataset.variant??'active tab'} ${el.className.split(' ')[0]} text contrast ${ratio.toFixed(2)}:1`);
  });
 });
 const failed=checks.filter(line=>line.startsWith('FAIL')).length;
 return checks.join('\n')+`\n${checks.length-failed} passed; ${failed} failed`;
}

function Notice(){
 const [open,setOpen]=useState(true);
 return <Alert id="notice" open={open}><AlertContent><AlertTitle>Saved</AlertTitle></AlertContent><button id="dismiss" onClick={()=>setOpen(false)}>Dismiss</button></Alert>;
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
 <fieldset id="locked" disabled><legend><Slider id="legend-slider" aria-label="Legend" defaultValue={[50]}/></legend><Slider id="locked-slider" aria-label="Locked" defaultValue={[50]}/><RadioGroup aria-label="Locked plan" defaultValue="a"><RadioCard value="a" label="A"/><RadioCard value="b" label="B"/></RadioGroup>
 <SegmentedControl aria-label="Locked view" defaultValue="a"><SegmentedControlItem value="a">A</SegmentedControlItem><SegmentedControlItem value="b">B</SegmentedControlItem></SegmentedControl><ColorPicker aria-label="Locked color" defaultValue="#7c3aed"/></fieldset>
 {(['light','dark','dark-oled'] as const).map(theme=><section key={theme} data-theme={theme} data-contrast={theme} style={{padding:12,background:'var(--vds-color-bg)'}}>
  {tones.map(tone=><Text key={tone} tone={tone}>{tone}</Text>)}{tones.map(tone=><Heading key={tone} level={4} tone={tone}>{tone}</Heading>)}
  {tones.map(tone=><Chip key={tone} appearance="outline" variant={tone}><ChipLabel>{tone}</ChipLabel></Chip>)}
  <BottomNav position="static" currentPath="/"><BottomNavItem href="/" icon={<Icon/>} label="Home"/><BottomNavItem href="/more" icon={<Icon/>} label="More"/></BottomNav>
 </section>)}
 <Notice/><button id="after-notice">After the notice</button>
 <Progress id="max" aria-label="Storage" value={25} max={50} size="xl" showLabel/><Progress id="over" aria-label="Over" value={120} size="xl" showLabel/>
 <div dir="rtl"><Progress id="rtl-progress" aria-label="RTL" value={50} size="xl" showLabel/></div>
 <Separator id="separator" data-kind="or" label="Or" decorative={false}/>
 <Avatar id="avatar" src={pixel} fallback="AB"/>
 <div><Chip disabled><ChipLabel>Locked</ChipLabel><ChipRemove id="disabled-remove" onClick={()=>removed++}/></Chip><Chip id="focus-chip" tabIndex={0}><ChipLabel>Focusable</ChipLabel></Chip><Chip><ChipLabel>Open</ChipLabel><ChipRemove id="enabled-remove" onClick={()=>removed++}/></Chip><Chip asChild disabled><button id="disabled-chip" type="button" onClick={()=>chipClicks++}>Action</button></Chip></div>
 <div><Toggle id="text-toggle"><Icon/>Notifications</Toggle><Toggle id="icon-toggle" aria-label="Bold"><Icon/></Toggle></div>
 <ButtonGroup attached variant="outline"><Button id="first">One</Button><Button id="loading-last" loading>Two</Button></ButtonGroup>
 <Button id="conditional" aria-label="Add" leftSection={false}><Icon/></Button>
 <p id="extra">Extra help</p><CheckboxGroup id="checks" label="Options" error="Pick one" aria-describedby="extra"><CheckboxField label="A"/></CheckboxGroup>
 <RadioGroup aria-label="Plan"><RadioCard id="plan-pro" value="pro" label="Pro" description="For teams" badge="Popular" trailing="$19"/></RadioGroup>
 <Text as="label" id="text-label" htmlFor="text-input">Name</Text><input id="text-input"/>
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);
