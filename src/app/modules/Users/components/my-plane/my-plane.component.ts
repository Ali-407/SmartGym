import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

export interface DayPlan {
  dayLabel: string;
  exercises: { name: string; sets: number; reps: number }[];
}

@Component({
  selector: 'app-my-plane',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-plane.component.html',
  styleUrl: './my-plane.component.scss'
})
export class MyPlaneComponent implements OnInit {

  @Input() compact = false;
  @Input() currentDayIndex = 0;
  @Output() currentDayIndexChange = new EventEmitter<number>();

  plan: any = null;
  workoutPlan: DayPlan[] = [];

  constructor(private router: Router) {}

  ngOnInit(): void {

    // ✅ هذا هو الحل - بيقرأ state من history مباشرة
    this.plan = history.state?.plan;

    console.log("🔥 Received Plan:", this.plan);

    if (this.plan?.plan_data?.workout_days) {
      this.workoutPlan = this.plan.plan_data.workout_days.map((day: any, index: number) => ({
        dayLabel: `Day ${index + 1} - ${day.focus || 'Workout'}`,
        exercises: day.exercises.map((ex: any) => ({
          name: ex.name,
          sets: ex.sets,
          reps: ex.reps
        }))
      }));
    }
  }

  get totalDays() {
    return this.workoutPlan.length;
  }

  get currentDayExercises() {
    return this.workoutPlan[this.currentDayIndex]?.exercises || [];
  }

  get currentDayLabel() {
    return this.workoutPlan[this.currentDayIndex]?.dayLabel || '';
  }

  nextDay() {
    if (this.currentDayIndex < this.totalDays - 1)
      this.currentDayIndexChange.emit(this.currentDayIndex + 1);
  }

  prevDay() {
    if (this.currentDayIndex > 0)
      this.currentDayIndexChange.emit(this.currentDayIndex - 1);
  }

  todayPlan() {
    localStorage.setItem('hasPlan', 'true');
    this.router.navigate(['/user/dashboard']);
  }
}