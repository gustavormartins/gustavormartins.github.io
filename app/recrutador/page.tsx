import type { Metadata } from 'next';
import RecruiterProfile from '@/components/RecruiterProfile';
export const metadata: Metadata = { title: 'Currículo de Gustavo Martins', alternates: {canonical:'/recrutador/'} };
export default function RecruiterPage(){return <RecruiterProfile/>}
