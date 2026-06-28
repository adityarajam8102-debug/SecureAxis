'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../../../store/auth';
import api from '../../../services/api';
import { Shield, Loader } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(1, 'Password is required')
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.post('/auth/login', data);
      
      if (res.data.mfaRequired) {
        // Redirect to MFA verify prompt
        window.location.href = `/verify-mfa?userId=${res.data.userId}`;
      } else {
        setAuth(res.data.user, res.data.accessToken);
        window.location.href = '/dashboard';
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Authentication connection failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-primary px-6 relative">
      <div className="absolute inset-0 cyber-grid-bg opacity-30"></div>
      
      <div className="glass-panel w-full max-w-md p-8 rounded-xl relative z-10">
        <div className="text-center mb-8">
          <a href="/" className="flex items-center justify-center gap-2 text-2xl font-bold tracking-wider font-mono mb-4">
            <Shield className="w-8 h-8 text-neon-blue" />
            SECURE<span className="text-neon-blue">AXIS</span>
          </a>
          <h2 className="text-lg font-bold font-mono uppercase text-text-secondary">Agent Auth Gate</h2>
        </div>

        {errorMsg && (
          <div className="bg-neon-pink/10 border border-neon-pink text-neon-pink p-3 rounded text-xs font-mono mb-6">
            Error: {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              {...register('email')}
              placeholder="agent@secureaxis.io"
              className="w-full bg-bg-tertiary border border-border-glass rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-neon-blue"
            />
            {errors.email && (
              <p className="text-xs text-neon-pink mt-1 font-mono">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">Access Token / Password</label>
              <a href="/forgot" className="text-xs text-neon-blue hover:underline">Forgot Code?</a>
            </div>
            <input
              type="password"
              {...register('password')}
              placeholder="••••••••"
              className="w-full bg-bg-tertiary border border-border-glass rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-neon-blue"
            />
            {errors.password && (
              <p className="text-xs text-neon-pink mt-1 font-mono">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-cyber-primary py-3 rounded text-sm font-bold flex items-center justify-center gap-2"
          >
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Establish Tunnel Connection'}
          </button>
        </form>

        <p className="text-xs text-center text-text-muted mt-8">
          First operations mission?{' '}
          <a href="/register" className="text-neon-blue hover:underline">Register Call Sign</a>
        </p>
      </div>
    </div>
  );
}
