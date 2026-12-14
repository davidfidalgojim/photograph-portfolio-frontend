import StaffPicker from "../components/StaffPicker";
import {useState} from "react";
import {Link} from "react-router-dom";
import {Resource} from "../components/Resource";
import LatestReportsSection from "../components/site/LatestReportsSection/LatestReportsSection";
import {getCatalogue} from "../services/site/editorial";
import {landingReportCards,selectLandingReports} from "../services/site/landingReports";
import {getSettings,latestReportsDefaults,saveSettings,type EditorialSettings} from "../services/site/settings";
import "../pages/site/editorial.css";

async function load(signal:AbortSignal){
    const [{events},{editorial}]=await Promise.all([getCatalogue(signal),getSettings(signal)]);
    return {cards:landingReportCards(events),editorial};
}

function Editor({cards,editorial}:Awaited<ReturnType<typeof load>>){
    const initial={
        landingReportMode:editorial.landingReportMode ?? "automatic",
        landingReportIds:editorial.landingReportIds ?? [],
        pinnedReportIds:editorial.pinnedReportIds ?? [],
    };
    const [saved,setSaved]=useState(initial);
    const [draft,setDraft]=useState(initial);
    const [query,setQuery]=useState("");
    const [busy,setBusy]=useState(false);
    const [message,setMessage]=useState("");
    const preview=selectLandingReports(cards,{...editorial,...draft});
    const dirty=JSON.stringify(draft)!==JSON.stringify(saved);

    function include(id:number,checked:boolean){
        setDraft(current=>({...current,
            landingReportIds:checked ? [...current.landingReportIds,id] : current.landingReportIds.filter(item=>item!==id),
            pinnedReportIds:checked ? current.pinnedReportIds : current.pinnedReportIds.filter(item=>item!==id),
        }));
    }
    function pin(id:number,checked:boolean){
        setDraft(current=>({...current,pinnedReportIds:checked ? [...current.pinnedReportIds,id] : current.pinnedReportIds.filter(item=>item!==id)}));
    }
    function move(index:number,offset:number){
        setDraft(current=>{
            const ids=[...current.pinnedReportIds];
            const [id]=ids.splice(index,1);
            ids.splice(index+offset,0,id);
            return {...current,pinnedReportIds:ids};
        });
    }
    async function save(){
        setBusy(true);
        setMessage("");
        try{
            await saveSettings(draft);
            setSaved(draft);
            setMessage("Selección guardada.");
        }catch{
            setMessage("No se pudo guardar la selección. Los cambios siguen en la vista previa.");
        }finally{setBusy(false);}
    }

    return <>
        <fieldset className="jf-report-editor" disabled={busy}>
            <legend>Publicación en la landing</legend>
            <div>Selección de reportajes
                <StaffPicker label="Selección de reportajes" options={[{value:"automatic",label:"Automática por fecha"},{value:"manual",label:"Manual"}]} value={draft.landingReportMode} onChange={value=>{
                    const mode=value as NonNullable<EditorialSettings["landingReportMode"]>;
                    setDraft(current=>({...current,landingReportMode:mode,
                        landingReportIds:mode==="manual" && current.landingReportIds.length===0
                            ? preview.map(card=>Number(card.id)) : current.landingReportIds,
                    }));
                }}/>
            </div>
            <label>Buscar por título<input type="search" value={query} onChange={event=>setQuery(event.target.value)}/></label>
            <ul className="jf-report-editor__list">
                {cards.filter(card=>card.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).map(card=>{
                    const id=Number(card.id);
                    const included=draft.landingReportMode==="automatic" || draft.landingReportIds.includes(id);
                    const pinned=draft.pinnedReportIds.includes(id);
                    return <li key={id}><span>{card.title} <small>{card.date}</small></span>
                        {draft.landingReportMode==="manual" && <label><input type="checkbox" checked={included} onChange={event=>include(id,event.target.checked)}/> Incluir<span className="jf-visually-hidden"> {card.title}</span></label>}
                        <label><input type="checkbox" checked={pinned} disabled={!included || (!pinned && draft.pinnedReportIds.length>=100)} onChange={event=>pin(id,event.target.checked)}/> Fijar<span className="jf-visually-hidden"> {card.title}</span></label>
                    </li>;
                })}
            </ul>
            {draft.pinnedReportIds.length>0 && <><h2>Orden de los fijados</h2><ol className="jf-report-editor__list">
                {draft.pinnedReportIds.map((id,index)=><li key={id}>
                    <span>{cards.find(card=>Number(card.id)===id)?.title ?? "Reportaje no disponible"}</span>
                    <button disabled={index===0} onClick={()=>move(index,-1)}>Subir</button>
                    <button disabled={index===draft.pinnedReportIds.length-1} onClick={()=>move(index,1)}>Bajar</button>
                    <button onClick={()=>pin(id,false)}>Quitar fijación</button>
                </li>)}
            </ol></>}
        </fieldset>
        <section aria-label="Vista previa de reportajes">
            <h2>Vista previa</h2>
            <p>{preview.length} reportajes visibles de un máximo de {editorial.latestReportCount ?? latestReportsDefaults.count}. <Link to="/admin/settings">Cambiar límite y columnas</Link></p>
            {preview.length ? <div inert><LatestReportsSection items={preview} columns={editorial.latestReportColumns ?? latestReportsDefaults.columns}/></div> : <p>La selección actual no muestra reportajes.</p>}
        </section>
        <div className="jf-tools">
            <button className="staff-primary" disabled={busy || !dirty} onClick={()=>void save()}>{busy?"Guardando…":"Guardar selección"}</button>
            <button disabled={busy || !dirty} onClick={()=>{setDraft(saved);setMessage("");}}>Descartar cambios</button>
            <span role="status">{message}</span>
        </div>
    </>;
}

export default function LandingReports(){
    return <main className="jf-site"><div className="jf-content">
        <Link to="/admin">Administración</Link>
        <h1>Reportajes de la landing</h1>
        <Resource load={load}>{result=><Editor {...result}/>}</Resource>
    </div></main>;
}
