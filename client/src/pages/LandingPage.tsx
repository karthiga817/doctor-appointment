import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, Shield, Star, User, Phone, Mail, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const LandingPage = () => {
    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Navigation */}
            <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Shield className="h-8 w-8 text-primary" />
                        <span className="text-xl font-bold text-primary">MedBook</span>
                    </div>
                    <div className="hidden md:flex items-center gap-6">
                        <a href="#services" className="text-sm font-medium hover:text-primary transition-colors">Services</a>
                        <a href="#doctors" className="text-sm font-medium hover:text-primary transition-colors">Doctors</a>
                        <a href="#testimonials" className="text-sm font-medium hover:text-primary transition-colors">Testimonials</a>
                        <Link to="/login">
                            <Button variant="outline">Login</Button>
                        </Link>
                        <Link to="/register">
                            <Button>Get Started</Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative py-20 md:py-32 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10 -z-10" />
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <motion.div {...fadeIn} className="space-y-6">
                            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-gray-900">
                                Your Health, <br />
                                <span className="text-primary">Our Priority</span>
                            </h1>
                            <p className="text-lg text-gray-600 max-w-lg">
                                Experience modern healthcare with our streamlined appointment system.
                                Connect with top specialists and manage your health journey effortlessly.
                            </p>
                            <div className="flex gap-4">
                                <Link to="/register">
                                    <Button size="lg" className="h-12 px-8 text-lg">Book Appointment</Button>
                                </Link>
                                <Link to="/login">
                                    <Button size="lg" variant="outline" className="h-12 px-8 text-lg">Patient Portal</Button>
                                </Link>
                            </div>
                            <div className="flex items-center gap-8 pt-8 text-gray-500">
                                <div className="flex items-center gap-2">
                                    <User className="h-5 w-5 text-primary" />
                                    <span>10k+ Patients</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Star className="h-5 w-5 text-primary" />
                                    <span>4.9/5 Rating</span>
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8 }}
                            className="relative"
                        >
                            <div className="aspect-square rounded-full bg-primary/10 absolute inset-0 -z-10 blur-3xl" />
                            <img
                                src="https://images.unsplash.com/photo-1638202993928-7267aad84c31?w=800&auto=format&fit=crop&q=60"
                                alt="Doctor with patient"
                                className="rounded-2xl shadow-2xl w-full object-cover aspect-[4/3]"
                            />
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Services Section */}
            <section id="services" className="py-20 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center max-w-2xl mx-auto mb-16">
                        <h2 className="text-3xl font-bold mb-4">Comprehensive Care</h2>
                        <p className="text-gray-600">We provide a wide range of medical services to ensure you get the best care possible.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { icon: Calendar, title: "Easy Scheduling", desc: "Book appointments online 24/7 with instant confirmation." },
                            { icon: Clock, title: "Zero Wait Time", desc: "Optimized scheduling to respect your time and reduce waiting." },
                            { icon: Shield, title: "Secure Records", desc: "Your medical history is encrypted and accessible only to you." }
                        ].map((service, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <Card className="h-full hover:shadow-lg transition-shadow border-none shadow-md bg-gray-50/50">
                                    <CardContent className="p-6 text-center space-y-4">
                                        <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto text-primary">
                                            <service.icon className="h-6 w-6" />
                                        </div>
                                        <h3 className="text-xl font-semibold">{service.title}</h3>
                                        <p className="text-gray-600">{service.desc}</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-gray-300 py-12">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4 text-white">
                                <Shield className="h-6 w-6" />
                                <span className="text-xl font-bold">MedBook</span>
                            </div>
                            <p className="text-sm text-gray-400">
                                Making healthcare accessible and efficient for everyone.
                            </p>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
                            <ul className="space-y-2 text-sm">
                                <li><a href="#" className="hover:text-white">About Us</a></li>
                                <li><a href="#" className="hover:text-white">Our Doctors</a></li>
                                <li><a href="#" className="hover:text-white">Services</a></li>
                                <li><a href="#" className="hover:text-white">Contact</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Legal</h4>
                            <ul className="space-y-2 text-sm">
                                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-4">Contact</h4>
                            <ul className="space-y-2 text-sm">
                                <li className="flex items-center gap-2">
                                    <Phone className="h-4 w-4" /> +1 (555) 123-4567
                                </li>
                                <li className="flex items-center gap-2">
                                    <Mail className="h-4 w-4" /> support@medbook.com
                                </li>
                                <li className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4" /> 123 Health St, Medical City
                                </li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-500">
                        © 2024 MedBook. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
