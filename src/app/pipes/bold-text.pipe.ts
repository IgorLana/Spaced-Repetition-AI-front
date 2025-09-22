import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'boldText',
  standalone: true
})
export class BoldTextPipe implements PipeTransform {

  constructor(private sanitizer: DomSanitizer) { }

  transform(value: string | undefined): SafeHtml {
    if (!value) {
      return '';
    }
    // Regex to find text wrapped in ** (e.g., **bold text**)
    const transformedValue = value.replace(/\*\*(.*?)\*\*/g, '<strong style="color: #FFA500; font-weight: 900; letter-spacing: 0.5px;">$1</strong>');
    return this.sanitizer.bypassSecurityTrustHtml(transformedValue);
  }
}
