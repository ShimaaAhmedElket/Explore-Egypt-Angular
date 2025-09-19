import { inject, Injectable, signal } from '@angular/core';

import { Place } from './place.model';
import { HttpClient } from '@angular/common/http';
import { map, catchError, throwError, tap } from 'rxjs';
import { platformBrowser } from '@angular/platform-browser';
import { ErrorService } from '../shared/error.service';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private userPlaces = signal<Place[]>([]);
  private httpClient= inject(HttpClient);
  private errorService= inject(ErrorService);

  loadedUserPlaces = this.userPlaces.asReadonly();

  loadAvailablePlaces() {
    return this.fetchPlaces('http://localhost:3000/places');
  }

  loadUserPlaces() {
    return this.fetchPlaces('http://localhost:3000/user-places').pipe(tap({
      next:(userPlaces)=>this.userPlaces.set(userPlaces)
    }));

  }

  addPlaceToUserPlaces(place: Place) {

    const prevPlace= this.userPlaces();
    if(!prevPlace.some((p)=>p.id === place.id )){
    this.userPlaces.set([...prevPlace, place] );

    }

    return this.httpClient.put('http://localhost:3000/user-places',{placeId: place.id}

    ).pipe(catchError((error) =>

{
  this.userPlaces.set(prevPlace)
this.errorService.showError('Failed To Store Selected Place');
  return throwError(()=>new Error('Failed To Store Selected Place'))
}
)

);

  }

  removeUserPlace(place: Place) {
  const prevPlace= this.userPlaces();
    if(prevPlace.some((p)=>p.id === place.id )){
    this.userPlaces.set(prevPlace.filter(p=>p.id!== place.id) );
  }
return this.httpClient.delete('http://localhost:3000/user-places/'+ place.id).pipe
(
  catchError(
    (error)=>{
      this.userPlaces.set(prevPlace);
      this.errorService.showError('Something Went Wrong, Please Try Again Later.');
      return throwError(()=>new Error('Something Went Wrong, Please Try Again Later.'));
    }
  )
);

}

  private fetchPlaces(url:string){
   return this.httpClient.get
<{places: Place[]}>(url).pipe(map(res=> res.places),
catchError(()=>throwError(()=>new Error('Something Went Wrong'))
))
  }

  private loadPlaces(){

  }
}
