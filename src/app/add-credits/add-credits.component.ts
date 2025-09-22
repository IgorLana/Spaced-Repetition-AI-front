
import { Component } from '@angular/core';
import { PaymentService } from '../services/payment.service';

@Component({
  selector: 'app-add-credits',
  standalone: true,
  imports: [],
  templateUrl: './add-credits.component.html',
  styleUrls: ['./add-credits.component.css']
})
export class AddCreditsComponent {
  constructor(private paymentService: PaymentService) { }

  purchase(packageId: string): void {
    this.paymentService.createPreference(packageId).subscribe({
      next: (response) => {
        window.location.href = response.redirectUrl;
      },
      error: (error) => {
        console.error('Failed to create payment preference', error);
        alert('Failed to create payment preference. Please try again later.');
      }
    });
  }
}
