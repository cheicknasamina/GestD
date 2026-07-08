export interface Visit {
  id: string;
  status?: 'PLANNED' | 'CHECKED_IN' | 'COMPLETED' | 'CANCELLED';
  statut?: 'PLANIFIEE' | 'ENREGISTREE' | 'TERMINEE' | 'ANNULEE';
  scheduledDate?: string;
  datePlanifiee?: string;
  checkInTime?: string;
  heureArrivee?: string;
  checkOutTime?: string;
  heureDepart?: string;
  notes?: string;
  doctor?: {
    name: string;
    specialty: string;
    hospital?: {
      name: string;
      address: string;
    };
  };
  medecin?: {
    nom: string;
    specialite: string;
    hopital?: {
      nom: string;
      adresse: string;
    };
  };
  timeLabel?: string;
  type?: 'doctor' | 'pharma' | 'lab';
  isToday?: boolean;
}
