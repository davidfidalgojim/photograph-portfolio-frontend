import {useCallback,useState} from "react";
import {BarChart3,Camera,Eye,MousePointer2,RefreshCw} from "lucide-react";
import {AdminButton} from "../components/Button/AdminButton";
import {Resource} from "../components/Resource";
import StaffPicker from "../components/StaffPicker";
import {imageUrl} from "../services/site/editorial";
import {getTraffic,type TrafficSummary} from "../services/site/traffic";
import AudienceStatistics from "./AudienceStatistics";
import TrafficExclusionsPanel from "./TrafficExclusions";
import "./statistics.css";

const metrics=[
    {kind:"report_click",label:"Clics en reportajes",icon:MousePointer2},
    {kind:"report_open",label:"Aperturas de reportajes",icon:Eye},
    {kind:"photo_view",label:"Vistas de fotografías",icon:Camera},
] as const;
const number=new Intl.NumberFormat("es-ES");
const date=new Intl.DateTimeFormat("es-ES",{day:"numeric",month:"short",timeZone:"UTC"});
const pageSize=20;

function StatisticsData({data,days}:{data:TrafficSummary;days:number}){
    const [metric,setMetric]=useState<(typeof metrics)[number]["kind"]>("report_click");
    const [report,setReport]=useState("");
    const [search,setSearch]=useState("");
    const [photoPage,setPhotoPage]=useState(1);
    const start=Date.parse(data.start+"T00:00:00Z");
    const daily=new Map(data.daily.filter(row=>row.kind===metric).map(row=>[row.day,Number(row.hits)]));
    const series=Array.from({length:days},(_,index)=>{
        const day=new Date(start+index*86400000);
        return {day, hits:daily.get(day.toISOString().slice(0,10)) ?? 0};
    });
    const maximum=Math.max(1,...series.map(row=>row.hits));
    const photos=data.photos.filter(photo=>!report || String(photo.reportId)===report);
    const matchingReports=data.reports.filter(row=>row.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
    const pages=Math.max(1,Math.ceil(photos.length/pageSize));
    const currentPage=Math.min(photoPage,pages);

    return <>
        {data.audience && <AudienceStatistics audience={data.audience} start={data.start} days={days}
            categoryTitle={id=>data.categories?.find(row=>row.id===id)?.title}
            reportTitle={id=>data.reports.find(row=>row.id===id)?.title}/>}
        <h2 className="audience-section-title">Interacciones con el portfolio</h2>
        <div className="staff-stats-metrics">
            {metrics.map(({kind,label,icon:Icon})=>{
                const record=data.totals.find(item=>item.kind===kind);
                return <button type="button" key={kind} aria-pressed={metric===kind} onClick={()=>setMetric(kind)}>
                    <Icon size={18}/><span>{label}</span>
                    <strong>{number.format(Number(record?.hits ?? 0))}</strong>
                    <small>{number.format(Number(record?.visitors ?? 0))} navegadores únicos</small>
                </button>;
            })}
        </div>
        <section className="staff-stats-panel" aria-label="Actividad diaria">
            <h2><BarChart3 size={19}/> {metrics.find(item=>item.kind===metric)?.label} por día</h2>
            <div className="staff-chart-scroll" tabIndex={0} aria-label="Gráfica diaria desplazable">
                <ol className="staff-chart">
                    {series.map(({day,hits})=><li key={day.toISOString()} title={date.format(day)+" · "+number.format(hits)}>
                        <div className="staff-chart-track"><span style={{height:(hits/maximum*100)+"%"}}/></div>
                        <small>{date.format(day)}</small><strong>{number.format(hits)}</strong>
                    </li>)}
                </ol>
            </div>
        </section>
        <section className="staff-stats-panel">
            <h2>Reportajes</h2>
            <label className="staff-stats-search">Buscar por título<input type="search" value={search} onChange={event=>setSearch(event.target.value)}/></label>
            <div className="staff-stats-table"><table>
                <thead><tr><th scope="col">Reportaje</th><th scope="col">Clics</th><th scope="col">Aperturas</th><th scope="col">Navegadores que hicieron clic</th></tr></thead>
                <tbody>{matchingReports.map(row=><tr key={row.id}><th scope="row">{row.title}</th><td>{number.format(Number(row.clicks))}</td>
                    <td>{number.format(Number(row.opens))}</td><td>{number.format(Number(row.visitors))}</td></tr>)}</tbody>
            </table></div>
            {!matchingReports.length && <p>No hay reportajes para esa búsqueda.</p>}
        </section>
        <section className="staff-stats-panel">
            <h2>Fotografías</h2>
            <StaffPicker label="Filtrar fotografías por reportaje" value={report} onChange={value=>{setReport(value);setPhotoPage(1);}}
                options={[{value:"",label:"Todos los reportajes"},...data.reports.map(item=>({value:String(item.id),label:item.title}))]}/>
            <div className="staff-stats-table"><table>
                <thead><tr><th scope="col">Fotografía</th><th scope="col">Vistas</th><th scope="col">Navegadores únicos</th></tr></thead>
                <tbody>{photos.slice((currentPage-1)*pageSize,currentPage*pageSize).map(photo=><tr key={photo.id}>
                    <th scope="row"><span className="staff-stats-photo"><img loading="lazy" src={imageUrl(photo.url,120)} alt=""/>
                        <span>{photo.title || "Fotografía "+photo.id}<small>{photo.report}</small></span></span></th>
                    <td>{number.format(Number(photo.views))}</td><td>{number.format(Number(photo.visitors))}</td></tr>)}</tbody>
            </table></div>
            {!photos.length && <p>No hay fotografías en esta selección.</p>}
            {pages>1 && <div className="staff-action-row">
                <AdminButton variant="secondary" disabled={currentPage<=1} onClick={()=>setPhotoPage(currentPage-1)}>Anterior</AdminButton>
                <span>Página {currentPage} de {pages}</span>
                <AdminButton variant="secondary" disabled={currentPage>=pages} onClick={()=>setPhotoPage(currentPage+1)}>Siguiente</AdminButton>
            </div>}
        </section>
    </>;
}

export default function Statistics(){
    const [days,setDays]=useState(30);
    const [version,setVersion]=useState(0);
    const load=useCallback((signal:AbortSignal)=>getTraffic(days,signal),[days]);
    return <main className="jf-site"><div className="jf-content staff-stats">
        <h1>Estadísticas</h1>
        <p>Las vistas se registran cuando una foto de la galería se carga y aparece en pantalla o se abre ampliada. Los navegadores únicos son una estimación.</p>
        <div className="staff-action-row">
            <StaffPicker label="Periodo de estadísticas" value={String(days)} onChange={value=>setDays(Number(value))}
                options={[7,30,90].map(day=>({value:String(day),label:"Últimos "+day+" días"}))}/>
            <AdminButton variant="secondary" icon={RefreshCw} onClick={()=>setVersion(value=>value+1)}>Actualizar</AdminButton>
        </div>
        <TrafficExclusionsPanel />
        <Resource key={days+":"+version} load={load}>{data=><StatisticsData data={data} days={days}/>}</Resource>
    </div></main>;
}
