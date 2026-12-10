import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-page-header',
  imports: [RouterLink],
  template: `
    <div class="app-content-header">
      <div class="container-fluid">
        <div class="row">
          <div class="col-sm-6"><h3 class="mb-0">{{ title() }}</h3></div>
          <div class="col-sm-6">
            <ol class="breadcrumb float-sm-end">
              <li class="breadcrumb-item"><a routerLink="/">Beranda</a></li>
              @if (parent()) {
                <li class="breadcrumb-item">{{ parent() }}</li>
              }
              <li class="breadcrumb-item active" aria-current="page">{{ title() }}</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly parent = input<string>('');
}
