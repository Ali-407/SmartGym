import { Component, OnInit } from '@angular/core';
import { InBodyService } from '../../services/in-body.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PlanService } from '../../services/plan.service';

@Component({
  selector: 'app-in-body',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './in-body.component.html',
  styleUrls: ['./in-body.component.scss']
})
export class InBodyComponent implements OnInit {

  inBodyData: any = null;
  loading = false;

  editableData = {
    age: 25,
    gender: 'male',
    activityLevel: 'moderate',
    trainingDays: 3,
    allergies: '',
    chronicDiseases: '',
    budgetLevel: 'moderate'
  };

  constructor(
    private inBodyService: InBodyService,
    private router: Router,
    private planService: PlanService
  ) {}

  ngOnInit(): void {
    this.getInBodyData();
  }

  getInBodyData() {
    this.loading = true;

    this.inBodyService.getInBody().subscribe({
      next: (res: any) => {
        const data = res?.data || res?.scan || res;

        this.inBodyData = {
          height: data.height_cm,
          bodyFatPercentage: data.body_fat_percentage,
          muscleMass: data.muscle_mass,
          fatMass: data.body_fat_mass,
          bmr: data.bmr,
          smm: data.smm,
          visceralFatLevel: data.visceral_fat,
          totalBodyWater: data.total_body_water,
          weight: data.weight || 75
        };

        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  increment(field: keyof typeof this.editableData, min: number, max: number) {
    if ((this.editableData[field] as number) < max)
      (this.editableData[field] as number)++;
  }

  decrement(field: keyof typeof this.editableData, min: number, max: number) {
    if ((this.editableData[field] as number) > min)
      (this.editableData[field] as number)--;
  }

  generatePlan() {
    if (!this.editableData.age ||
        !this.editableData.gender ||
        !this.editableData.activityLevel ||
        !this.editableData.trainingDays) {
      alert("Please fill all required fields");
      return;
    }

    const payload = {
      age: Number(this.editableData.age),
      gender: this.editableData.gender,
      activity_level: this.editableData.activityLevel,
      training_days: Number(this.editableData.trainingDays),
      allergies: this.editableData.allergies || 'none',
      disease: this.editableData.chronicDiseases || 'none',
      budget_level: this.editableData.budgetLevel || 'moderate',

      height: this.inBodyData.height,
      weight: this.inBodyData.weight,
      body_fat_percentage: this.inBodyData.bodyFatPercentage,
      muscle_mass: this.inBodyData.muscleMass,
      fat_mass: this.inBodyData.fatMass,
      bmr: this.inBodyData.bmr,
      smm: this.inBodyData.smm,
      visceral_fat: this.inBodyData.visceralFatLevel,
      total_body_water: this.inBodyData.totalBodyWater
    };

    console.log("🔥 Payload:", payload);

    this.planService.generatePlan(payload).subscribe({
      next: (res: any) => {
        console.log("✅ PLAN:", res);
        this.router.navigate(['/user/my-plan'], {
          state: { plan: res.data }
        });
      },
      error: (err) => {
        console.log("❌ ERROR:", err);
      }
    });
  }
}