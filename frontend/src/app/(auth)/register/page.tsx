'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../../../services/api';
import { Shield, Loader } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Must contain at least one special character')
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.post('/auth/register', data);
      // Redirect to verification panel, passing email as query param
      window.location.href = `/verify?email=${encodeURIComponent(data.email)}&mock=${res.data.mockVerifyToken}`;
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Registration failed');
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
          <h2 className="text-lg font-bold font-mono uppercase text-text-secondary">Initialize Agent Profile</h2>
        </div>

        {errorMsg && (
          <div className="bg-neon-pink/10 border border-neon-pink text-neon-pink p-3 rounded text-xs font-mono mb-6">
            Error: {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Agent Call Sign / Name</label>
            <input
              type="text"
              {...register('name')}
              placeholder="e.g. Neo"
              className="w-full bg-bg-tertiary border border-border-glass rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-neon-blue"
            />
            {errors.name && (
              <p className="text-xs text-neon-pink mt-1 font-mono">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Email Address</label>
            <input
              type="email"
              {...register('email')}
              placeholder="name@domain.com"
              className="w-full bg-bg-tertiary border border-border-glass rounded px-4 py-3 text-sm text-white focus:outline-none focus:border-neon-blue"
            />
            {errors.email && (
              <p className="text-xs text-neon-pink mt-1 font-mono">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2">Cipher Secret / Password</label>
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
            className="w-full btn-cyber-primary py-3 rounded text-sm font-bold flex items-center justify-center gap-2 mt-2"
          >
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Confirm Profile Creation'}
          </button>
        </form>

        <p className="text-xs text-center text-text-muted mt-8">
          Tunnel connection established?{' '}
          <a href="/login" className="text-neon-blue hover:underline">Log in here</a>
        </p>
      </div>
    </div>
  );
}
