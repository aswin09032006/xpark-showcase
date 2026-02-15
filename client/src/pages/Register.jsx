import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const Register = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({ email: '', code: '', firstName: '', lastName: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleStart = async (e) => {
        e.preventDefault();
        try {
            await api('/auth/register/start', 'POST', { email: formData.email });
            setStep(2);
            setError('');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        try {
            await api('/auth/register/verify', 'POST', { email: formData.email, code: formData.code });
            setStep(3);
            setError('');
        } catch (err) {
            setError(err.message);
        }
    };

    const handleComplete = async (e) => {
        e.preventDefault();
        try {
            await api('/auth/register/complete', 'POST', formData);
            navigate('/login');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-[80vh]">
            <div className="w-full max-w-md p-8 space-y-6 bg-card rounded-lg shadow-md border border-border">
                <h2 className="text-2xl font-bold text-center">Register</h2>
                {error && <div className="p-3 text-sm text-destructive bg-destructive/10 rounded">{error}</div>}
                
                {step === 1 && (
                    <form onSubmit={handleStart} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Email</label>
                            <input name="email" type="email" value={formData.email} onChange={handleChange} className="w-full px-3 py-2 bg-input rounded-md" required />
                        </div>
                        <button type="submit" className="w-full py-2 bg-primary text-primary-foreground rounded-md">Send Code</button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleVerify} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Verification Code</label>
                            <input name="code" type="text" value={formData.code} onChange={handleChange} className="w-full px-3 py-2 bg-input rounded-md" required />
                        </div>
                        <button type="submit" className="w-full py-2 bg-primary text-primary-foreground rounded-md">Verify Code</button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleComplete} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <input name="firstName" placeholder="First Name" value={formData.firstName} onChange={handleChange} className="px-3 py-2 bg-input rounded-md" required />
                            <input name="lastName" placeholder="Last Name" value={formData.lastName} onChange={handleChange} className="px-3 py-2 bg-input rounded-md" required />
                        </div>
                        <input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} className="w-full px-3 py-2 bg-input rounded-md" required />
                        <button type="submit" className="w-full py-2 bg-primary text-primary-foreground rounded-md">Complete Registration</button>
                    </form>
                )}
                
                <div className="text-center text-sm">
                    Already have an account? <Link to="/login" className="text-primary hover:underline">Login</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;
