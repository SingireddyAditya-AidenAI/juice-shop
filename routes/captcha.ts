/*
 * Copyright (c) 2014-2026 Bjoern Kimminich & the OWASP Juice Shop contributors.
 * SPDX-License-Identifier: MIT
 */

import { type Request, type Response, type NextFunction } from 'express'
import { CaptchaModel } from '../models/captcha'

export function captchas () {
  return async (req: Request, res: Response) => {
    const captchaId = req.app.locals.captchaId++
    const operators = ['*', '+', '-']

    const firstTerm = Math.floor((Math.random() * 10) + 1)
    const secondTerm = Math.floor((Math.random() * 10) + 1)
    const thirdTerm = Math.floor((Math.random() * 10) + 1)

    const firstOperator = operators[Math.floor((Math.random() * 3))]
    const secondOperator = operators[Math.floor((Math.random() * 3))]

    const expression = firstTerm.toString() + firstOperator + secondTerm.toString() + secondOperator + thirdTerm.toString()

    // Evaluate the simple three-term expression without using eval to avoid code injection.
    // Respect operator precedence for '*', otherwise evaluate left-to-right for + and -.
    const applyOp = (op: string, a: number, b: number) => {
      switch (op) {
        case '*': return a * b
        case '+': return a + b
        case '-': return a - b
        default: return 0
      }
    }

    let computed: number
    if (firstOperator === '*' || secondOperator === '*') {
      if (firstOperator === '*') {
        const temp = applyOp(firstOperator, firstTerm, secondTerm)
        computed = applyOp(secondOperator, temp, thirdTerm)
      } else {
        const temp = applyOp(secondOperator, secondTerm, thirdTerm)
        computed = applyOp(firstOperator, firstTerm, temp)
      }
    } else {
      // no multiplication involved; evaluate left-to-right
      const temp = applyOp(firstOperator, firstTerm, secondTerm)
      computed = applyOp(secondOperator, temp, thirdTerm)
    }

    const answer = computed.toString()

    const captcha = {
      captchaId,
      captcha: expression,
      answer
    }
    const captchaInstance = CaptchaModel.build(captcha)
    await captchaInstance.save()
    res.json(captcha)
  }
}

export const verifyCaptcha = () => async (req: Request, res: Response, next: NextFunction) => {
  try {
    const captcha = await CaptchaModel.findOne({ where: { captchaId: req.body.captchaId } })
    if ((captcha != null) && req.body.captcha === captcha.answer) {
      next()
    } else {
      res.status(401).send(res.__('Wrong answer to CAPTCHA. Please try again.'))
    }
  } catch (error) {
    next(error)
  }
}
