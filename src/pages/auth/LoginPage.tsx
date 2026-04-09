import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { login, getMe } from '@/api/auth';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { GraduationCap, Loader2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

//   const onSubmit = async (data: LoginForm) => {
//     setError(null);
//     try {
//       const token = await login(data);
//       const me = await getMe();  // need token in localStorage first
//       // temporarily store token so getMe() can read it
//       localStorage.setItem('auth-storage', JSON.stringify({ state: { token: token.access_token } }));
//       const user = await getMe();
//       setAuth(token.access_token, user);

//       if (user.role === 'admin') navigate('/admin');
//       else if (user.role === 'teacher') navigate('/teacher');
//       else navigate('/student');
//     } catch (err: unknown) {
//       const msg = (err as { response?: { data?: { detail?: string } } })
//         ?.response?.data?.detail ?? 'Invalid credentials';
//       setError(typeof msg === 'string' ? msg : 'Login failed');
//     }
//   };

const onSubmit = async (data: LoginForm) => {
  setError(null);
  try {
    // Step 1: get token
    const tokenData = await login(data);

    // Step 2: temporarily stash token so the Axios interceptor can read it
    localStorage.setItem(
      'auth-storage',
      JSON.stringify({ state: { token: tokenData.access_token } })
    );

    // Step 3: fetch profile (interceptor will now attach the Bearer header)
    const user = await getMe();

    // Step 4: write to Zustand store (overwrites the temp localStorage entry)
    setAuth(tokenData.access_token, user);

    // Step 5: redirect based on role
    if (user.role === 'admin') navigate('/admin');
    else if (user.role === 'teacher') navigate('/teacher');
    else navigate('/student');
  } catch (err: unknown) {
    localStorage.removeItem('auth-storage');
    const msg =
      (err as { response?: { data?: { detail?: string } } })?.response?.data
        ?.detail ?? 'Invalid credentials';
    setError(typeof msg === 'string' ? msg : 'Login failed');
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-700">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-primary rounded-full">
              <GraduationCap className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold">Vidyarthi</CardTitle>
          <CardDescription>AI-Powered School Intelligence Platform</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@school.edu"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in…</>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}