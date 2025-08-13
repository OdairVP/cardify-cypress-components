import React from 'react'
import AddCard from './AddCard'



Cypress.Commands.add('alertErrorHaveText', (expectedText) => {
  cy.contains('.alert-error', expectedText)
    .should('be.visible')
})

Cypress.Commands.add('fillCardForm', (card) => {
  cy.get('[data-cy="number"]').type(card.number)
  cy.get('[data-cy="holderName"]').type(card.holderName)
  cy.get('[data-cy="expirationDate"]').type(card.expirationDate)
  cy.get('[data-cy="cvv"]').type(card.cvv)
  cy.get(`[data-cy="bank-${card.bank}"]`).click()
})

Cypress.Commands.add('submitCardForm', () => {
  cy.get('[data-cy="saveMyCard"]').click()
})

describe('<AddCard />', () => {

  const myCard = {
    number: '4242424242424242',
    holderName: 'Odair V',
    expirationDate: '12/35',
    cvv: '123',
    bank: 'neon'
  }

  beforeEach(() => {
    cy.viewport(1440, 900)
    cy.mount(<AddCard />)
  })

  it('Exibe erros quando os campos não são informados', () => {
    cy.contains('button', 'Adicionar Cartão').click()

    const alerts = [
      'Número do cartão é obrigatório',
      'Nome do titular é obrigatório',
      'Data de expiração é obrigatória',
      'CVV é obrigatório',
      'Selecione um banco'
    ]

    alerts.forEach(alert => {
      cy.alertErrorHaveText(alert)
    })

  })

  it('Deve cadastrar um novo cartão de credito', () => {
    cy.fillCardForm(myCard)

    cy.intercept('POST', 'http://wallet.cardfify.dev/api/cards', (req) => {
      req.reply({
        statusCode: 201,
        body: myCard
      })
    }).as('addCard')

    cy.submitCardForm()
    cy.wait('@addCard')

    cy.get('.notice-success')
      .should('be.visible')
      .and('have.text', 'Cartão cadastrado com sucesso!')

  })
  // nome com 1 caracter
  it('Valida nome do titular com menos de 2 caracteres', () => {
    cy.fillCardForm({ ...myCard, holderName: 'O' })
    cy.submitCardForm()

    cy.alertErrorHaveText('Nome deve ter pelo menos 2 caracteres')
  })

  // data expiração com data invalida
  it('Valida data de expiração inválida', () => {
    cy.fillCardForm({ ...myCard, expirationDate: '13/35' })
    cy.submitCardForm()

    cy.alertErrorHaveText('Data de expiração inválida ou vencida')
  })

  // data expiração com data vencida
  it('Valida data de expiração vencida', () => {
    cy.fillCardForm({ ...myCard, expirationDate: '01/25' })
    cy.submitCardForm()

    cy.alertErrorHaveText('Data de expiração inválida ou vencida')
  })

  // data expiração com data menor de 4 numeros
  it('Valida data de expiração com data menor de 4 numeros', () => {
    cy.fillCardForm({ ...myCard, expirationDate: '0/35' })
    cy.submitCardForm()

    cy.alertErrorHaveText('Data de expiração inválida ou vencida')
  })

  // data expiração com data invalida
  it('Valida data de expiração mes 1 digitos', () => {
    cy.fillCardForm({ ...myCard, expirationDate: '3/35' })
    cy.submitCardForm()

    cy.alertErrorHaveText('Data de expiração inválida ou vencida')
  })

  // preenchimento com 1 digito
  it('Valida CVV com 1 digitos', () => {
    cy.fillCardForm({ ...myCard, cvv: '1' })
    cy.submitCardForm()

    cy.alertErrorHaveText('CVV deve ter 3 ou 4 dígitos')
  })

  // preenchimento com 2 digito
  it('Valida CVV com 2 digitos', () => {
    cy.fillCardForm({ ...myCard, cvv: '12' })
    cy.submitCardForm()

    cy.alertErrorHaveText('CVV deve ter 3 ou 4 dígitos')
  })

})