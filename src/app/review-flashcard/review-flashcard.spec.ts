import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReviewFlashcard } from './review-flashcard';

describe('ReviewFlashcard', () => {
  let component: ReviewFlashcard;
  let fixture: ComponentFixture<ReviewFlashcard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewFlashcard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReviewFlashcard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
