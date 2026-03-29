import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Loader2, Save } from 'lucide-react';
import { format } from 'date-fns';

type DaySchedule = {
    day: string;
    startTime: string;
    endTime: string;
    isEnabled: boolean;
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DoctorAvailability = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [schedule, setSchedule] = useState<DaySchedule[]>(
        DAYS.map(day => ({ day, startTime: '09:00', endTime: '17:00', isEnabled: true }))
    );
    const [leaveDays, setLeaveDays] = useState<Date[]>([]);

    useEffect(() => {
        const fetchDoctorProfile = async () => {
            if (!user?.id) return;
            try {
                const res = await fetch(`/api/doctors/${user.id}`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.availability && Array.isArray(data.availability) && data.availability.length > 0) {
                        // Merge with default structure to ensure integrity
                        const mergedSchedule = DAYS.map(day => {
                            const found = data.availability.find((item: any) => item.day === day);
                            if (found) return found;
                            return { day, startTime: '09:00', endTime: '17:00', isEnabled: true };
                        });
                        setSchedule(mergedSchedule);
                    }
                    if (data.leaveDays) {
                        // Normalize dates to midnight local time for consistent comparison
                        const normalizedDates = data.leaveDays.map((d: string) => {
                            const date = new Date(d);
                            date.setHours(0, 0, 0, 0);
                            return date;
                        });
                        setLeaveDays(normalizedDates);
                    }
                }
            } catch (error) {
                console.error('Failed to fetch profile:', error);
            }
        };
        fetchDoctorProfile();
    }, [user?.id]);

    const handleScheduleChange = (index: number, field: keyof DaySchedule, value: any) => {
        const newSchedule = [...schedule];
        newSchedule[index] = { ...newSchedule[index], [field]: value };
        setSchedule(newSchedule);
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/doctors/${user?.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    availability: schedule,
                    leaveDays: leaveDays.map(d => format(d, 'yyyy-MM-dd')),
                }),
            });

            if (!res.ok) throw new Error('Failed to update availability');

            toast({
                title: "Success",
                description: "Availability updated successfully",
            });
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Failed to update availability",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Availability Management</h1>
                <Button onClick={handleSave} disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Weekly Schedule</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {schedule.map((day, index) => (
                            <div key={day.day} className="flex items-center gap-4 p-3 border rounded-lg">
                                <div className="flex items-center gap-2 w-32">
                                    <Switch
                                        checked={day.isEnabled}
                                        onCheckedChange={(checked) => handleScheduleChange(index, 'isEnabled', checked)}
                                    />
                                    <span className={day.isEnabled ? 'font-medium' : 'text-muted-foreground'}>
                                        {day.day}
                                    </span>
                                </div>
                                {day.isEnabled && (
                                    <div className="flex items-center gap-2 flex-1">
                                        <Input
                                            type="time"
                                            value={day.startTime}
                                            onChange={(e) => handleScheduleChange(index, 'startTime', e.target.value)}
                                            className="w-32"
                                        />
                                        <span>to</span>
                                        <Input
                                            type="time"
                                            value={day.endTime}
                                            onChange={(e) => handleScheduleChange(index, 'endTime', e.target.value)}
                                            className="w-32"
                                        />
                                    </div>
                                )}
                            </div>
                        ))}
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Leave Days</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Calendar
                            mode="multiple"
                            selected={leaveDays}
                            onSelect={(dates) => {
                                console.log('onSelect called, dates:', dates);
                                const normalizedDates = dates?.map(date => {
                                    const normalized = new Date(date);
                                    normalized.setHours(0, 0, 0, 0);
                                    return normalized;
                                }) || [];
                                setLeaveDays(normalizedDates);
                            }}
                            fromDate={new Date()}
                            toDate={new Date(new Date().setFullYear(new Date().getFullYear() + 1))}
                            className="rounded-md border"
                            classNames={{
                                day_selected: "bg-red-500 text-white hover:bg-red-600 focus:bg-red-600",
                            }}
                        />
                        <div className="mt-4 flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded bg-red-500"></div>
                                <span className="text-muted-foreground">Unavailable (Leave)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 rounded border bg-background"></div>
                                <span className="text-muted-foreground">Available</span>
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Select dates to mark as unavailable.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default DoctorAvailability;
