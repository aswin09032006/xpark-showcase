import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useAuth();
    
    return (
        <div className="space-y-6 pt-20">
            <h1 className="text-3xl font-bold">Welcome, {user?.firstName || user?.username}!</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="p-6 bg-card rounded-lg border border-border shadow-sm">
                    <h3 className="text-lg font-semibold mb-2">My Profile</h3>
                    <p className="text-muted-foreground">Email: {user?.email}</p>
                    <p className="text-muted-foreground">Role: {user?.role}</p>
                </div>
                <div className="p-6 bg-card rounded-lg border border-border shadow-sm">
                    <h3 className="text-lg font-semibold mb-2">Showcase Status</h3>
                    <p className="text-muted-foreground">This is a simplified dashboard for the code showcase.</p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
