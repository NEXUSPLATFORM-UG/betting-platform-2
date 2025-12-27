import { Routes } from '@angular/router';
import { MainContentComponent } from './components/main-content/main-content.component';
import { LiveComponent } from './components/live/live.component';

export const routes: Routes = [
	{ path: '', component: MainContentComponent },
	{ path: 'live', component: LiveComponent }
];
