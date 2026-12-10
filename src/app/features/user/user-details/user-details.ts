import { Component, inject, signal } from '@angular/core';
import { UserService } from '../../../core/services/user-service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IUserProfileMetaData } from '../../../core/models/iuser';
import { HttpClient } from '@angular/common/http';
import { disabled } from '@angular/forms/signals';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-user-details',
  styleUrl: './user-details.scss',
  templateUrl: './user-details.html',
})
export class UserDetails {
  isLoading = signal<boolean>(false);
  errorMsg = signal<string | null>(null);

  userService = inject(UserService);
  fb = inject(FormBuilder);
  http = inject(HttpClient);

  userFirstName = signal<string>('');
  userLastName = signal<string>('');
  userEmail = signal<string>('');

  userPicture = signal<string | null>(null);
  userNumber = signal<string | null>(null);
  userAddress = signal<string | null>(null);
  userAge = signal<number | null>(null);

  ngOnInit() {
    this.http
      .get<IUserProfileMetaData>(`https://restaurantapi.stepacademy.ge/api/users/profile`)
      .subscribe({
        next: (data) => {
          console.log('-----------------------------');

          this.userFirstName.set(data.data.firstName);
          this.userLastName.set(data.data.lastName);
          this.userEmail.set(data.data.email);

          this.userPicture.set(data.data.picture);
          this.userNumber.set(data.data.phoneNumber);
          this.userAddress.set(data.data.address);
          this.userAge.set(data.data.age);

          console.log(
            '\n',
            `first name: ${this.userFirstName()}`,
            '\n',
            `last name: ${this.userLastName()}`,
            '\n',
            `email: ${this.userEmail()}`,
            '\n',
            `pfp link: ${this.userPicture()}`,
            '\n',
            `phone number: ${this.userNumber()}`,
            '\n',
            `address: ${this.userAddress()}`,
            '\n',
            `age: ${this.userAge()} `,
            '\n',
          );
          this.fillForm();

          this.isLoading.set(false);
        },
        error: (err) => {
          console.log('-------------------------------');

          console.log('user profile get error:', err);
          this.errorMsg.set(err.error.detail);
          console.log(this.errorMsg());

          this.isLoading.set(false);
        },
      });
  }

  fillForm() {
    this.profileForm.get('profileEmail')?.setValue(this.userEmail());
    this.profileForm.controls['profileEmail'].disable();

    this.profileForm.get('profileFirstName')?.setValue(this.userFirstName());
    this.profileForm.get('profileLastName')?.setValue(this.userLastName());

    if (this.userPicture()) {
      this.profileForm.get('profilePicture')?.setValue(this.userPicture());
    }

    if (this.userNumber()) {
      this.profileForm.get('profilePhoneNum')?.setValue(this.userNumber());
    }

    if (this.userAddress()) {
      this.profileForm.get('profileAddress')?.setValue(this.userAddress());
    }

    if (this.userAge()) {
      this.profileForm.get('profileAge')?.setValue(this.userAge());
    }
  }

  profileForm: FormGroup = this.fb.group({
    profilePicture: [''],
    profileFirstName: ['', [Validators.required]],
    profileLastName: ['', [Validators.required]],
    profileEmail: ['', [Validators.required, Validators.email]],
    profilePhoneNum: [''],
    profileAddress: [''],
    profileAge: [0 || null],
  });

  get profilePicture() {
    return this.profileForm.controls['profilePicture'];
  }

  get profileFirstName() {
    return this.profileForm.controls['profileFirstName'];
  }
  get profileLastName() {
    return this.profileForm.controls['profileLastName'];
  }
  get profileEmail() {
    return this.profileForm.controls['profileEmail'];
  }
  get profilePhoneNum() {
    return this.profileForm.controls['profilePhoneNum'];
  }
  get profileAddress() {
    return this.profileForm.controls['profileAddress'];
  }
  get profileAge() {
    return this.profileForm.controls['profileAge'];
  }

  onSubmit() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    console.log('form values:', this.profileForm.value);

    const newUserInfo = {
      firstName: this.profileForm.value.profileFirstName,
      lastName: this.profileForm.value.profileLastName,
      phoneNumber: null,
      picture: null,
      address: null,
      age: null,
    };

    if (this.profileForm.value.profilePhoneNum !== '') {
      newUserInfo.phoneNumber = this.profileForm.value.profilePhoneNum;
    } else {
      newUserInfo.phoneNumber = null;
    }

    if (this.profileForm.value.profilePicture !== '') {
      newUserInfo.picture = this.profileForm.value.profilePicture;
    } else {
      newUserInfo.picture = null;
    }

    if (this.profileForm.value.profileAddress !== '') {
      newUserInfo.address = this.profileForm.value.profileAddress;
    } else {
      newUserInfo.address = null;
    }

    if (this.profileForm.value.profileAge !== '') {
      newUserInfo.age = this.profileForm.value.profileAge;
    } else {
      newUserInfo.age = null;
    }

    console.log('new user info: ', newUserInfo);
    this.userService.updateUserProfile(newUserInfo);
  }
}
