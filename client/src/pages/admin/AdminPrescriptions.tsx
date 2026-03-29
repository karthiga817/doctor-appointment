import React, { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Search, User, Stethoscope } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { safeFormat } from '../../lib/utils';

type Prescription = {
    id: string;
    patientId: string;
    doctorId: string;
    medications: string;
    instructions: string;
    createdAt: string;
};

const AdminPrescriptions = () => {
    const { prescriptions, loading } = useApp();
    const [filteredPrescriptions, setFilteredPrescriptions] = useState(prescriptions);
    const [search, setSearch] = useState('');

    useEffect(() => {
        setFilteredPrescriptions(prescriptions);
    }, [prescriptions]);

    useEffect(() => {
        if (search) {
            const lowerSearch = search.toLowerCase();
            setFilteredPrescriptions(prescriptions.filter(p =>
                p.medications.toLowerCase().includes(lowerSearch) ||
                p.instructions.toLowerCase().includes(lowerSearch) ||
                p.patientName.toLowerCase().includes(lowerSearch) ||
                p.doctorName.toLowerCase().includes(lowerSearch)
            ));
        } else {
            setFilteredPrescriptions(prescriptions);
        }
    }, [search, prescriptions]);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">All Prescriptions</h1>
            </div>

            <Card>
                <CardHeader>
                    <div className="relative max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search medications..."
                            className="pl-8"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date Created</TableHead>
                                <TableHead>Patient</TableHead>
                                <TableHead>Doctor</TableHead>
                                <TableHead>Medications</TableHead>
                                <TableHead>Instructions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredPrescriptions.map((prescription) => (
                                <TableRow key={prescription.id}>
                                    <TableCell>{safeFormat(prescription.createdAt, 'MMM d, yyyy')}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4 text-muted-foreground" />
                                            <span>{prescription.patientName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Stethoscope className="h-4 w-4 text-muted-foreground" />
                                            <span>{prescription.doctorName}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium">{prescription.medications}</TableCell>
                                    <TableCell className="max-w-md truncate" title={prescription.instructions}>
                                        {prescription.instructions}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredPrescriptions.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                                        No prescriptions found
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

export default AdminPrescriptions;
