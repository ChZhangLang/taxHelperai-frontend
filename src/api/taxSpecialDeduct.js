import service from './index'

const taxSpecialDeductApi = {
  addChildEducation: (data) => {
    return service.post('/tax/special-deduct/child-education', data)
  },
  addHouseLoan: (data) => {
    return service.post('/tax/special-deduct/house-loan', data)
  },
  addHouseRent: (data) => {
    return service.post('/tax/special-deduct/house-rent', data)
  },
  addElderSupport: (data) => {
    return service.post('/tax/special-deduct/elder-support', data)
  },
  addContinueEducation: (data) => {
    return service.post('/tax/special-deduct/continue-education', data)
  },
  addSeriousIllness: (data) => {
    return service.post('/tax/special-deduct/serious-illness', data)
  },
  deleteDeduct: (id) => {
    return service.delete(`/tax/special-deduct/${id}`)
  },
  getDeductList: () => {
    return service.get('/tax/special-deduct/list')
  },
  getDeductAmount: (year, month) => {
    return service.get('/tax/special-deduct/amount', { params: { year, month } })
  },
  getFilingRecords: (year) => {
    return service.get('/tax/special-deduct/records', { params: { year } })
  }
}

export default taxSpecialDeductApi