export interface CommonResponseInterface<T> {
  data: T,  
  status: number,
  message: string,
  timestamp: Date,
}
