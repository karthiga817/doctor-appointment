import React, { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '../../contexts/AppContext';
import { safeFormat } from '../../lib/utils';
import { Search, User, Stethoscope } from 'lucide-react';

type Appointment = {
    id: string;
    patientId: string;
    doctorId: string;
    date: string;
    time: string;
    status: 'pending' | 'confirmed' | 'rejected' | 'cancelled' | 'completed';
    reason: string;
};

const AdminAppointments = () => {
    const { appointments, loading } = useApp();
    const [filteredAppointments, setFilteredAppointments] = useState(appointments);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');

    useEffect(() => {
        setFilteredAppointments(appointments);
    }, [appointments]);

    useEffect(() => {
        let result = appointments;

        if (search) {
            const lowerSearch = search.toLowerCase();
            result = result.filter(app =>
                app.reason.toLowerCase().includes(lowerSearch) ||
                app.date.includes(lowerSearch) ||
                app.patientName.toLowerCase().includes(lowerSearch) ||
                app.doctorName.toLowerCase().includes(lowerSearch)
            );
        }

        if (statusFilter !== 'all') {
            result = result.filter(app => app.status === statusFilter);
        }

        setFilteredAppointments(result);
    }, [search, statusFilter, appointments]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'default';
            case 'pending': return 'secondary';
            case 'completed': return 'outline';
            case 'cancelled': return 'destructive';
            default: return 'secondary';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">All Appointments</h1>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by reason or date..."
                                className="pl-8"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date & Time</TableHead>
                                <TableHead>Patient</TableHead>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Reason</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAppointments.map((appointment) => (
                                <TableRow key={appointment.id}>
                                    <TableCell>
                                        <div className="font-medium">{safeFormat(appointment.date, 'MMM d, yyyy')}</div>
                                        <div className="text-xs text-muted-foreground">{appointment.time}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4 text-muted-foreground" />
                                            <span>{appointment.patientName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Stethoscope className="h-4 w-4 text-muted-foreground" />
                                            <span>{appointment.doctorName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{appointment.reason}</TableCell>
                                    <TableCell>
                                        <Badge variant={getStatusColor(appointment.status) as any}>
                                            {appointment.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className="text-xs text-muted-foreground hover:underline cursor-pointer">View Details</span>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredAppointments.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                        No appointments found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminAppointments;
