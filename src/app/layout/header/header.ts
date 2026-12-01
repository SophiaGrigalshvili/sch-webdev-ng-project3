import { Component, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { UserService } from '../../core/services/user-service';
import { AuthService } from '../../core/services/auth-service';

@Component({
  imports: [RouterModule],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  userService = inject(UserService);
  authService = inject(AuthService);

  ngOnInit() {
    if (this.authService.isLoggedIn()) {
      this.userService.getUser();
      this.authService.refreshAccessToken();
    }
  }

  isUserBurgerOn = signal<boolean>(false);

  userBurger() {
    this.isUserBurgerOn.set(!this.isUserBurgerOn());
  }

  isBurgerOn = signal<boolean>(false);

  burger() {
    this.isBurgerOn.set(!this.isBurgerOn());
  }
}
