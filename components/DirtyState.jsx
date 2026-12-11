'use client';
import {createContext,useContext,useEffect,useLayoutEffect,useState} from 'react';
import {snapshot,hasChanges} from '@/lib/dirty.mjs';
export const DirtyContext=createContext(null);
export function useDirty(value,busy=false){const context=useContext(DirtyContext),[baseline,setBaseline]=useState(()=>snapshot(value));const dirty=hasChanges(value,baseline);useLayoutEffect(()=>{if(!context)return;context.current={dirty,busy};return ()=>{context.current={dirty:false,busy:false};};},[context,dirty,busy]);return {dirty,markSaved:v=>setBaseline(snapshot(v)),canLeave:()=>!busy&&!document.querySelector('[data-uploading="true"]')&&(!dirty||window.confirm('Discard unsaved changes?'))};}
export function usePending(busy,enabled=true){const context=useContext(DirtyContext);useLayoutEffect(()=>{if(!context||!enabled)return;context.listBusy=busy;return ()=>{context.listBusy=false;};},[context,busy,enabled]);}
export function useUnloadWarning(ref){useEffect(()=>{const handler=e=>{if(ref.current.dirty||ref.current.busy||ref.listBusy||document.querySelector('[data-uploading="true"]')){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',handler);return ()=>window.removeEventListener('beforeunload',handler);},[ref]);}
