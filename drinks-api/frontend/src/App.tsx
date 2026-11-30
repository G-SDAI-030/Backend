import { BrowserRouter, Route, Routes } from 'react-router';
import { Navbar } from './components/Navbar';
import { ProtectedLayout } from './components/ProtectedLayout';
import { AuthProvider } from './context/AuthProvider';
import { CreateDrinkPage, DrinkPage, HomePage, LoginPage, NotFoundPage, RegisterPage } from './app/pages';

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <div className="min-h-screen bg-base-200 text-base-content">
                    <Navbar />
                    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
                        <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/drink/:id" element={<DrinkPage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route element={<ProtectedLayout />}>
                                <Route path="/create" element={<CreateDrinkPage />} />
                            </Route>
                            <Route path="*" element={<NotFoundPage />} />
                        </Routes>
                    </main>
                </div>
            </AuthProvider>
        </BrowserRouter>
    );
}
