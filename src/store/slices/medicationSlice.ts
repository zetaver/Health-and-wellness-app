import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { MedicationState, Medication, AdherenceEntry, MedicationReminder } from '@types/index';

const initialState: MedicationState = {
  medications: [],
  reminders: [],
  adherenceStats: {
    daily: 0,
    weekly: 0,
    monthly: 0,
  },
  upcomingReminders: [],
  loading: false,
  error: null,
};

export const medicationSlice = createSlice({
  name: 'medication',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    
    // Medications
    addMedication: (state, action: PayloadAction<Medication>) => {
      state.medications.push(action.payload);
      // Generate reminders for the new medication
      const reminders = generateReminders(action.payload);
      state.reminders.push(...reminders);
      updateUpcomingReminders(state);
    },
    updateMedication: (state, action: PayloadAction<Medication>) => {
      const index = state.medications.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.medications[index] = action.payload;
        // Update related reminders
        state.reminders = state.reminders.filter(r => r.medicationId !== action.payload.id);
        const newReminders = generateReminders(action.payload);
        state.reminders.push(...newReminders);
        updateUpcomingReminders(state);
      }
    },
    deleteMedication: (state, action: PayloadAction<string>) => {
      state.medications = state.medications.filter(m => m.id !== action.payload);
      state.reminders = state.reminders.filter(r => r.medicationId !== action.payload);
      updateUpcomingReminders(state);
    },
    setMedications: (state, action: PayloadAction<Medication[]>) => {
      state.medications = action.payload;
      // Regenerate all reminders
      state.reminders = [];
      action.payload.forEach(medication => {
        const reminders = generateReminders(medication);
        state.reminders.push(...reminders);
      });
      updateUpcomingReminders(state);
    },
    
    // Adherence
    addAdherenceEntry: (state, action: PayloadAction<{ medicationId: string; entry: AdherenceEntry }>) => {
      const medication = state.medications.find(m => m.id === action.payload.medicationId);
      if (medication) {
        medication.adherenceLog.push(action.payload.entry);
        // Update reminder status
        const reminder = state.reminders.find(r => 
          r.medicationId === action.payload.medicationId &&
          r.scheduledTime === action.payload.entry.scheduledTime
        );
        if (reminder) {
          reminder.status = action.payload.entry.status === 'taken' ? 'completed' : 'missed';
        }
        updateUpcomingReminders(state);
        calculateAdherenceStats(state);
      }
    },
    updateAdherenceEntry: (state, action: PayloadAction<{ medicationId: string; entry: AdherenceEntry }>) => {
      const medication = state.medications.find(m => m.id === action.payload.medicationId);
      if (medication) {
        const entryIndex = medication.adherenceLog.findIndex(e => e.id === action.payload.entry.id);
        if (entryIndex !== -1) {
          medication.adherenceLog[entryIndex] = action.payload.entry;
          calculateAdherenceStats(state);
        }
      }
    },
    
    // Reminders
    setReminders: (state, action: PayloadAction<MedicationReminder[]>) => {
      state.reminders = action.payload;
      updateUpcomingReminders(state);
    },
    markReminderCompleted: (state, action: PayloadAction<string>) => {
      const reminder = state.reminders.find(r => r.id === action.payload);
      if (reminder) {
        reminder.status = 'completed';
        updateUpcomingReminders(state);
      }
    },
    markReminderMissed: (state, action: PayloadAction<string>) => {
      const reminder = state.reminders.find(r => r.id === action.payload);
      if (reminder) {
        reminder.status = 'missed';
        updateUpcomingReminders(state);
      }
    },
    
    // Adherence Stats
    updateAdherenceStats: (state, action: PayloadAction<{ daily: number; weekly: number; monthly: number }>) => {
      state.adherenceStats = action.payload;
    },
    
    // Bulk operations
    initializeMedicationData: (state, action: PayloadAction<{ medications: Medication[]; reminders: MedicationReminder[] }>) => {
      state.medications = action.payload.medications;
      state.reminders = action.payload.reminders;
      updateUpcomingReminders(state);
      calculateAdherenceStats(state);
    },
  },
});

// Helper functions
function generateReminders(medication: Medication): MedicationReminder[] {
  const reminders: MedicationReminder[] = [];
  const today = new Date();
  
  // Generate reminders for the next 30 days
  for (let day = 0; day < 30; day++) {
    const currentDate = new Date(today);
    currentDate.setDate(currentDate.getDate() + day);
    
    medication.reminderTimes.forEach(timeString => {
      const [hours, minutes] = timeString.split(':').map(Number);
      const reminderTime = new Date(currentDate);
      reminderTime.setHours(hours, minutes, 0, 0);
      
      // Only create future reminders
      if (reminderTime > new Date()) {
        reminders.push({
          id: `${medication.id}_${reminderTime.getTime()}`,
          medicationId: medication.id,
          medicationName: medication.name,
          scheduledTime: reminderTime.toISOString(),
          status: 'pending',
        });
      }
    });
  }
  
  return reminders;
}

function updateUpcomingReminders(state: MedicationState) {
  const now = new Date();
  state.upcomingReminders = state.reminders
    .filter(r => r.status === 'pending' && new Date(r.scheduledTime) > now)
    .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())
    .slice(0, 5); // Keep only next 5 reminders
}

function calculateAdherenceStats(state: MedicationState) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  let dailyTotal = 0, dailyTaken = 0;
  let weeklyTotal = 0, weeklyTaken = 0;
  let monthlyTotal = 0, monthlyTaken = 0;
  
  state.medications.forEach(medication => {
    medication.adherenceLog.forEach(entry => {
      const entryDate = new Date(entry.scheduledTime);
      
      if (entryDate >= today) {
        dailyTotal++;
        if (entry.status === 'taken') dailyTaken++;
      }
      
      if (entryDate >= weekAgo) {
        weeklyTotal++;
        if (entry.status === 'taken') weeklyTaken++;
      }
      
      if (entryDate >= monthAgo) {
        monthlyTotal++;
        if (entry.status === 'taken') monthlyTaken++;
      }
    });
  });
  
  state.adherenceStats = {
    daily: dailyTotal > 0 ? Math.round((dailyTaken / dailyTotal) * 100) : 0,
    weekly: weeklyTotal > 0 ? Math.round((weeklyTaken / weeklyTotal) * 100) : 0,
    monthly: monthlyTotal > 0 ? Math.round((monthlyTaken / monthlyTotal) * 100) : 0,
  };
}

export const {
  setLoading,
  setError,
  clearError,
  addMedication,
  updateMedication,
  deleteMedication,
  setMedications,
  addAdherenceEntry,
  updateAdherenceEntry,
  setReminders,
  markReminderCompleted,
  markReminderMissed,
  updateAdherenceStats,
  initializeMedicationData,
} = medicationSlice.actions;

export default medicationSlice.reducer;