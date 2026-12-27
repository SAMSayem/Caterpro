import { redirect } from 'next/navigation';
export default function BookingAlias({params}:{params:{id:string}}){redirect(`/dashboard/customer/bookings/${params.id}`);}
