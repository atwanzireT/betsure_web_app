import CrudPage from '../../components/CrudPage';
export default function Page(){return <CrudPage title="Notifications" subtitle="Send and view notifications." table="notifications" columns={['id','user_id','title','message','is_read','created_at']} fields={[{name:'user_id',type:'number'},{name:'title'},{name:'message'},{name:'is_read',type:'checkbox'}]} order="created_at"/>}
