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
    const safeEvaluate = (expr: string): number => {
      // only allow digits, whitespace and the operators + - *
      if (!/^[0-9+\-*\s]+$/.test(expr)) {
        throw new Error('Invalid characters in expression')
      }
      // tokenize numbers and operators
      const tokens = expr.match(/\d+|[+\-*]/g)
      if (!tokens) throw new Error('Invalid expression')

      // convert number tokens to numbers
      const values: Array<number | string> = tokens.map(t => (/[+\-*]/.test(t) ? t : Number(t)))

      // first handle multiplication
      let i = 0
      while (i < values.length) {
        if (values[i] === '*') {
          const left = values[i - 1] as number
          const right = values[i + 1] as number
          const result = left * right
          // replace left, '*', right with result
          values.splice(i - 1, 3, result)
          i = Math.max(i - 1, 0)
        } else {
          i += 1
        }
      }

      // now handle addition and subtraction left-to-right
      let result = values[0] as number
      i = 1
      while (i < values.length) {
        const operator = values[i] as string
        const operand = values[i + 1] as number
        if (operator === '+') result = result + operand
        else if (operator === '-') result = result - operand
        i += 2
      }
      return result
    }

    const answer = safeEvaluate(expression).toString()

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
