import type { Metadata } from 'next';
import { LiquidPortfolio } from '@/components/LiquidPortfolio';
import '../../liquid.css';
const projects=["sales","opslens","blast","salinha","blohshos","replica"] as const;
export function generateStaticParams(){return projects.map(project=>({project}))}
export const dynamicParams=false;
export async function generateMetadata({params}:{params:Promise<{project:string}>}):Promise<Metadata>{const {project}=await params;return {title:project+' — Case',alternates:{canonical:'/work/'+project+'/'}}}
export default async function Page({params}:{params:Promise<{project:string}>}){const {project}=await params;return <LiquidPortfolio view="case" projectId={project}/>}
