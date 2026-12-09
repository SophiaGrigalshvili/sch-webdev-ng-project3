import { Component, inject, signal } from '@angular/core';
import { UserService } from '../../../core/services/user-service';

@Component({
  imports: [],
  selector: 'app-acc-settings',
  styleUrl: './acc-settings.scss',
  templateUrl: './acc-settings.html',
})
export class AccSettings {
  userService = inject(UserService);

  isPromptOpen = signal<boolean>(false);

  promptToggle() {
    this.isPromptOpen.set(!this.isPromptOpen());
  }

  deleteConfirm() {
    this.userService.deleteAccount();
  }
}
